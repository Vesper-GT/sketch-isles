'use strict';

// Fast-start MP4 for WebCodecs access units in decode order. Input is AVC with
// length-prefixed NAL units and raw AAC-LC or Opus (no ADTS or Ogg wrapper).
const zero = n => Buffer.alloc(n);
const str = s => Buffer.from(s, 'ascii');
function words(size, values) {
  const b = zero(size * values.length);
  values.forEach((v, i) => b.writeUIntBE(v, size * i, size));
  return b;
}
const u16 = (...values) => words(2, values);
const u32 = (...values) => words(4, values);
function box(type, ...parts) {
  const size = parts.reduce((n, b) => n + b.length, 8);
  return Buffer.concat([u32(size), str(type), ...parts], size);
}
const full = (type, vf, ...parts) => box(type, u32(vf), ...parts);
const identity = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);
const dataReference = box('dinf', full('dref', 0, u32(1), full('url ', 1)));
const sampleHeader = Buffer.concat([zero(6), u16(1)]);

function descriptor(tag, ...parts) {
  const data = Buffer.concat(parts);
  const length = [data.length & 127];
  for (let n = data.length >>> 7; n; n >>>= 7) length.unshift(128 | (n & 127));
  return Buffer.concat([Buffer.from([tag, ...length]), data]);
}

function aacDescription(config, samples, rate, channels) {
  if (!config.length) {
    const index = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050,
      16000, 12000, 11025, 8000, 7350].indexOf(rate);
    if (index < 0 || channels > 2) throw new Error('Supply AAC AudioSpecificConfig');
    config = u16((2 << 11) | (index << 7) | (channels << 3));
  }
  const sizes = samples.map(b => b.length);
  const peak = Math.max(...sizes);
  const average = sizes.reduce((n, size) => n + size, 0) / sizes.length;
  const bitRate = size => Math.ceil(size * 8 * rate / 1024);
  const decoder = descriptor(4, Buffer.from([0x40, 0x15]), words(3, [peak]),
    u32(bitRate(peak), bitRate(average)), descriptor(5, config));
  return full('esds', 0, descriptor(3, u16(2), zero(1), decoder, descriptor(6, Buffer.from([2]))));
}

// WebCodecs supplies an OpusHead packet (LE), whereas MP4 stores dOps (BE).
function opusDescription(config, rate, channels) {
  if (config.subarray(0, 8).toString('ascii') === 'OpusHead') {
    if (config.length < 19) throw new Error('Truncated OpusHead');
    config = Buffer.concat([Buffer.from([0, config[9]]), u16(config.readUInt16LE(10)),
      u32(config.readUInt32LE(12)), u16(config.readUInt16LE(16)), config.subarray(18)]);
  } else if (!config.length && channels <= 2) {
    config = Buffer.concat([Buffer.from([0, channels]), u16(312), u32(rate), zero(3)]);
  }
  if (config.length < 11 || config[0] !== 0 || config[1] !== channels ||
      (config[10] && config.length < 13 + channels)) throw new Error('Invalid dOps');
  return { desc: box('dOps', config), skip: config.readUInt16BE(2) };
}

function track(t, movieScale, movieDuration, base) {
  const { id, samples, offsets, timescale, delta, entry, keys, skip, width, height } = t;
  const count = samples.length;
  const duration = count * delta;
  const playable = Math.min(movieDuration, Math.round((duration - skip) * movieScale / timescale));
  const header = full('tkhd', 7, u32(0, 0, id, 0, playable), zero(8),
    u16(0, 0, keys ? 0 : 0x100, 0), identity, u32(width * 65536, height * 65536));
  // Trim codec priming and any trailing padding to the picture's running time.
  const edit = skip || duration * movieScale > movieDuration * timescale
    ? box('edts', full('elst', 0, u32(1, playable, skip), u16(1, 0))) : zero(0);
  const mediaHeader = full('mdhd', 0, u32(0, 0, timescale, duration), u16(0x55c4, 0));
  const handler = full('hdlr', 0, zero(4), str(keys ? 'vide' : 'soun'), zero(12),
    str(keys ? 'VideoHandler\0' : 'SoundHandler\0'));
  const mediaInfo = keys ? full('vmhd', 1, zero(8)) : full('smhd', 0, zero(4));
  // 80 ms of Opus pre-roll lets a decoder recover when seeking.
  const recovery = t.opus ? Buffer.concat([
    full('sgpd', 0x01000000, str('roll'), u32(2, 1), u16(0xfffc)),
    full('sbgp', 0, str('roll'), u32(1, count, 1))
  ]) : zero(0);
  const table = box('stbl',
    full('stsd', 0, u32(1), entry),
    full('stts', 0, u32(1, count, delta)),
    keys ? full('stss', 0, u32(keys.length, ...keys.map(k => k + 1))) : zero(0),
    full('stsc', 0, u32(1, 1, 1, 1)),
    full('stsz', 0, u32(0, count), words(4, samples.map(b => b.length))),
    full('stco', 0, u32(count), words(4, offsets.map(offset => base + offset))),
    recovery);
  return box('trak', header, edit, box('mdia', mediaHeader, handler,
    box('minf', mediaInfo, dataReference, table)));
}

module.exports = function mux({ width, height, fps, video, keys, avcC,
  codec, audio, rate = 48000, config, channels = 2 }) {
  if (!video.length || !audio.length || !(fps > 0) || !(width > 0) || !(height > 0) ||
      !(rate > 0) || !(channels > 0)) throw new Error('Invalid track parameters');
  if (keys[0] !== 0 || keys.some((k, i) => !Number.isInteger(k) || k >= video.length ||
      (i && k <= keys[i - 1]))) throw new Error('Expected sorted keyframe indices starting at 0');
  if (!avcC || avcC.length < 7 || avcC[0] !== 1) throw new Error('Expected AVCDecoderConfigurationRecord');
  if (codec !== 'opus' && codec !== 'aac') throw new Error('Expected aac or opus');
  const opus = codec === 'opus';
  config = Buffer.from(config || []);
  const audioScale = opus ? 48000 : rate;
  const { desc, skip } = opus ? opusDescription(config, rate, channels)
    : { desc: aacDescription(config, audio, rate, channels), skip: 0 };
  const v = {
    id: 1, samples: video, keys, width, height, skip: 0, offsets: [],
    timescale: Math.round(fps * 1000), delta: 1000,
    entry: box('avc1', sampleHeader, zero(16), u16(width, height),
      u32(0x480000, 0x480000, 0), u16(1), zero(32), u16(24, 0xffff), box('avcC', avcC))
  };
  const a = {
    id: 2, samples: audio, opus, width: 0, height: 0, skip, offsets: [],
    timescale: audioScale, delta: opus ? 960 : 1024,
    entry: box(opus ? 'Opus' : 'mp4a', sampleHeader, zero(8),
      u16(channels, 16, 0, 0), u32(audioScale * 65536), desc)
  };

  // One sample per chunk. Interleave on the presentation timeline.
  const chunks = [];
  let bytes = 0;
  while (v.offsets.length < video.length || a.offsets.length < audio.length) {
    const vi = v.offsets.length, ai = a.offsets.length;
    const nextVideo = vi * v.delta * a.timescale <= (ai * a.delta - a.skip) * v.timescale;
    const t = ai === audio.length || (vi < video.length && nextVideo) ? v : a;
    const data = t.samples[t.offsets.length];
    if (!data.length) throw new Error('Empty access unit');
    t.offsets.push(bytes);
    chunks.push(data);
    bytes += data.length;
  }
  const ftyp = box('ftyp', str('isom'), u32(512), str('isomiso2iso6avc1mp41'));
  const duration = Math.round(video.length * v.delta * audioScale / v.timescale);
  const mvhd = full('mvhd', 0, u32(0, 0, audioScale, duration, 0x10000), u16(0x100),
    zero(10), identity, zero(24), u32(3));
  const moov = base => box('moov', mvhd, track(v, audioScale, duration, base),
    track(a, audioScale, duration, base));
  // stco has fixed-width entries, so the first pass gives the final data offset.
  const base = ftyp.length + moov(0).length + 8;
  return Buffer.concat([ftyp, moov(base), u32(bytes + 8), str('mdat'), ...chunks], base + bytes);
};
