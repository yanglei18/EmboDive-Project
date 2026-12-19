# EmboDive: Turning a Locally Deployed MLLM into a Real-Time Robot-Use Agent

[Project page](https://yanglei18.github.io/EmboDive-Project/) · **[Technical Report (PDF)](https://yanglei18.github.io/EmboDive-Project/EmboDive.pdf)** · [Simulation code](https://github.com/yanglei18/EmboDive)

This static research site presents recorded simulation episodes, an interactive control-loop diagram, paired timing comparisons and benchmark results. All videos, fonts and playback data are stored locally. The site works at a repository subpath and needs no build step, inference endpoint or API key.

## Preview and deployment

Open `index.html` to preview the site. For a project site on GitHub Pages, publish the contents of this folder from the root of the chosen publishing branch. Keep the `assets` directory and the relative paths intact.

## Reading the demos

- The LIBERO demos replay recorded control actions at the original timestamps. The serial and streaming example compares two successful runs of the same task.
- The RoboTwin demonstration uses joint positions, gripper widths and timestamps from one successful run. MuJoCo re-simulates block motion. The start and finish images are original camera frames.
- The interactive results table distinguishes reported reference results from EmboDive simulation runs. Timing definitions and evaluation subsets differ across benchmarks. The [results CSV](./EmboDive-results.csv) contains the numerical summary.

## Acknowledgements

The site uses [MuJoCo](https://mujoco.org/), [LIBERO](https://github.com/Lifelong-Robot-Learning/LIBERO), [LIBERO-Pro](https://github.com/Zxy-MLlab/LIBERO-PRO), [LIBERO-Plus](https://github.com/sylvestf/LIBERO-plus) and [RoboTwin](https://github.com/RoboTwin-Platform/RoboTwin). Dual-arm geometry comes from the [RoboTwin 2.0 embodiment assets](https://huggingface.co/datasets/TianxingChen/RoboTwin2.0/tree/main). Geist fonts and Lucide icons retain their respective notices in [THIRD-PARTY-NOTICES.txt](./THIRD-PARTY-NOTICES.txt).

