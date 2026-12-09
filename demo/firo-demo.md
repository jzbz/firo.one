# Rebuilding the terminal demo SVG

```bash
python3 -m venv /tmp/termtosvg-venv
source /tmp/termtosvg-venv/bin/activate
pip install termtosvg
termtosvg ../assets/images/firo-demo.svg -c "./firo-demo.sh" -g 100x25 -t window_frame_js
```
