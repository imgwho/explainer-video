#!/usr/bin/env python3
"""在已渲染的竖屏 MP4 上叠加一段本地视频，保留底片音轨。"""
import argparse
import json
import os
from decimal import Decimal, InvalidOperation
from pathlib import Path
import subprocess
import tempfile


def seconds(text):
    try:
        value = Decimal(text)
        if value.is_finite() and 0 <= value <= 10**9 and value == value.quantize(Decimal('0.000001')):
            return value.quantize(Decimal('0.000001'))
    except InvalidOperation:
        pass
    raise argparse.ArgumentTypeError('请输入非负秒数，精度至微秒')


def probe(path):
    if not path.is_file() or path.suffix.lower() != '.mp4':
        raise ValueError(f'需要本地 MP4 文件：{path}')
    data = subprocess.check_output([
        'ffprobe', '-v', 'error', '-protocol_whitelist', 'file', '-f', 'mov',
        '-select_streams', 'V:0', '-show_entries',
        'stream=width,height,duration,sample_aspect_ratio:stream_side_data=rotation',
        '-of', 'json', str(path)])
    streams = json.loads(data)['streams']
    if not streams or not streams[0].get('duration'):
        raise ValueError(f'缺少视频流或时长：{path}')
    stream = streams[0]
    if stream.get('sample_aspect_ratio', '1:1') != '1:1':
        raise ValueError(f'仅支持方形像素：{path}')
    width, height = stream['width'], stream['height']
    for side in stream.get('side_data_list', []):
        angle = side.get('rotation', 0)
        if angle % 90:
            raise ValueError(f'不支持非直角旋转：{path}')
        if angle % 180:
            width, height = height, width
    return width, height, Decimal(stream['duration'])


def compose(args):
    base, clip, output = (p.absolute() for p in (args.base, args.clip, args.output))
    if output.suffix.lower() != '.mp4' or os.path.lexists(output):
        raise ValueError('输出必须是新 MP4 文件，禁止覆盖输入或已有路径')
    width, height, length = probe(base)
    _, _, available = probe(clip)
    if width >= height or width % 2 or height % 2:
        raise ValueError('底片须为宽高均为偶数的竖屏视频')
    x, y, w, h = args.rect
    if min(x, y) < 0 or min(w, h) < 2 or x + w > width or y + h > height:
        raise ValueError('矩形尺寸无效或超出底片')
    if any(n % 2 for n in args.rect):
        raise ValueError('为对齐 YUV 4:2:0，矩形坐标和尺寸须为偶数')
    end = args.at + args.duration
    if args.duration <= 0 or end > length or args.start + args.duration > available:
        raise ValueError('时长须为正，且片段不能超出任一视频的范围')

    # 使用微秒时基定位，避免将叠加时刻舍入到素材帧率。末帧补齐至底片帧边界。
    graph = (
        f'[1:V:0]scale={w}:{h}:force_original_aspect_ratio=decrease:'
        'force_divisible_by=2,setsar=1,tpad=stop_mode=clone:stop_duration=1,'
        f'settb=AVTB,setpts=PTS-STARTPTS+{args.at:f}/TB[insert];'
        f'[0:V:0][insert]overlay=x={x}+({w}-w)/2:y={y}+({h}-h)/2:'
        f'eof_action=pass:enable=\'gte(t,{args.at:f})*lt(t,{end:f})\'[video]')
    with tempfile.TemporaryDirectory(dir=output.parent, prefix='.overlay-') as folder:
        temp = Path(folder) / 'video.mp4'
        local = ['-protocol_whitelist', 'file', '-f', 'mov']
        subprocess.run([
            'ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-n',
            *local, '-i', str(base), '-ss', f'{args.start:f}', '-t', f'{args.duration:f}',
            *local, '-i', str(clip), '-filter_complex', graph,
            '-map', '[video]', '-map', '0:a?', '-map', '0:s?', '-c:a', 'copy', '-c:s', 'copy',
            '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
            str(temp)], check=True)
        # 原子创建，编码期间出现的同名文件也不会被替换。
        os.link(temp, output)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('base', type=Path, help='竖屏底片')
    parser.add_argument('clip', type=Path, help='实拍素材')
    parser.add_argument('output', type=Path, help='新 MP4 路径')
    parser.add_argument('--start', type=seconds, default=Decimal(0), help='素材起点（秒）')
    parser.add_argument('--duration', type=seconds, required=True, help='片段时长（秒）')
    parser.add_argument('--at', type=seconds, required=True, help='底片开始叠加时刻（秒）')
    parser.add_argument('--rect', type=int, nargs=4, required=True, metavar=('X', 'Y', 'W', 'H'))
    try:
        compose(parser.parse_args())
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        parser.error(str(exc))


if __name__ == '__main__':
    main()
