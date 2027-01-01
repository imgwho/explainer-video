"""Run directly with Python and ffmpeg on PATH. Set TMPDIR to choose the test root."""
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

SCRIPT = Path(__file__).resolve().parents[1] / 'scripts' / 'overlay_clip.py'


def ffmpeg(*args):
    return subprocess.check_output(['ffmpeg', '-v', 'error', '-nostdin', '-n', *args])


def fixture(path, video, tone):
    ffmpeg('-f', 'lavfi', '-i', video, '-f', 'lavfi', '-i', f'sine=f={tone}:d=2',
           '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', str(path))


class OverlayTest(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory(prefix='overlay-test-')
        self.addCleanup(folder.cleanup)
        root = Path(folder.name)
        self.base = root / 'base.mp4'
        self.clip = root / 'local clip.mp4'
        self.output = root / 'out.mp4'
        fixture(self.base, 'color=blue:s=120x200:r=10:d=2,drawbox=20:168:80:12:white:fill', 440)
        fixture(self.clip, "color=red:s=160x80:r=20:d=2,drawbox=color=lime:t=fill:enable='gte(t,1)'", 880)

    def invoke(self, output, *extra):
        return subprocess.run([sys.executable, str(SCRIPT), str(self.base), str(self.clip),
                               str(output), '--start', '0.75', '--duration', '0.6', '--at', '0.4',
                               '--rect', '20', '40', '80', '80', *extra], capture_output=True)

    def test_frames_and_audio(self):
        result = self.invoke(self.output)
        self.assertEqual(result.returncode, 0, result.stderr)
        frames = ffmpeg('-i', str(self.output), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-')
        self.assertEqual(len(frames), 20 * 120 * 200 * 3)
        blue, red, green = (0, 0, 255), (255, 0, 0), (0, 255, 0)
        for i in range(20):
            center = red if 4 <= i < 7 else green if 7 <= i < 10 else blue
            for x, y, expected in [(60, 80, center), (24, 64, center), (96, 96, center),
                                   (60, 50, blue), (60, 110, blue), (10, 80, blue),
                                   (60, 174, (255, 255, 255))]:
                pos = ((i * 200 + y) * 120 + x) * 3
                actual = frames[pos:pos + 3]
                self.assertTrue(all(abs(a - b) < 20 for a, b in zip(actual, expected)),
                                (i, x, y, tuple(actual), expected))
        def audio(path):
            return ffmpeg('-i', str(path), '-map', '0:a', '-c:a', 'copy', '-f', 'adts', '-')
        self.assertEqual(audio(self.output), audio(self.base))

    def test_refuses_invalid_requests(self):
        for options in [('--duration', '0'), ('--duration', 'nan'), ('--at', '-1'),
                        ('--at', '1.5'), ('--start', '1.5'), ('--rect', '42', '40', '80', '80')]:
            with self.subTest(options=options):
                self.assertNotEqual(self.invoke(self.output, *options).returncode, 0)
                self.assertFalse(self.output.exists())
        self.output.write_bytes(b'existing')
        for path in (self.base, self.clip, self.output):
            before = path.read_bytes()
            self.assertNotEqual(self.invoke(path).returncode, 0)
            self.assertEqual(path.read_bytes(), before)


if __name__ == '__main__':
    unittest.main()
