import { spawnSync } from 'node:child_process';
import { existsSync, statfsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function runPreflight(input, output = './out', fps = 24) {
  const ffmpegOk = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status === 0;
  const fail = reason => ({ ffmpegOk, input, recommendation: 'NO_GO', reason });
  if (!ffmpegOk) return fail('Install FFmpeg on PATH');
  if (!input || !existsSync(input)) return fail('Provide a readable input video');
  if (!Number.isFinite(fps) || fps <= 0) return fail('Expected positive fps');
  const probe = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries',
    'stream=width,height,duration:format=duration', '-of', 'json', resolve(input)], { encoding: 'utf8' });
  if (probe.status !== 0) return fail(probe.error?.message || probe.stderr);
  const data = JSON.parse(probe.stdout);
  const stream = data.streams?.[0];
  const durationSec = Number(stream?.duration || data.format?.duration);
  if (!stream || !Number.isFinite(durationSec) || durationSec <= 0) return fail('No video with known duration');
  const totalFrames = Math.max(1, Math.round(durationSec * fps));
  const estimatedDiskMb = Math.ceil(totalFrames * 2 * 60 / 1024);
  let parent = resolve(output);
  while (!existsSync(parent) && dirname(parent) !== parent) parent = dirname(parent);
  let freeDiskMb = null;
  try {
    const { bavail, bsize } = statfsSync(parent);
    freeDiskMb = Math.floor(bavail * bsize / 1048576);
  } catch { /* Unknown capacity must stay visible */ }
  const warn = freeDiskMb === null || freeDiskMb < estimatedDiskMb * 2 || estimatedDiskMb > 500;
  return { ffmpegOk, input, width: stream.width, height: stream.height, durationSec, fps,
    totalFrames, estimatedDiskMb, freeDiskMb, estimate: 'two variants at 60 KiB each per frame',
    recommendation: warn ? 'WARN_DISK' : 'GO' };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const report = runPreflight(process.argv[2], process.argv[3], Number(process.argv[4] ?? 24));
  console.log(JSON.stringify(report, null, 2));
  if (report.recommendation === 'NO_GO') process.exitCode = 1;
}
