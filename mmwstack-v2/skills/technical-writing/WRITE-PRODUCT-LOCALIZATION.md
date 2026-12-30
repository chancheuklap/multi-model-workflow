# Commands and navigation paths

- **Command vagueness**: replacing concrete, runnable shell commands or navigation breadcrumbs with vague concept summaries (e.g. "运行压缩命令" instead of runnable `wsl --manage <distro> --set-sparse true`, or "在设置中迁移" instead of exact `Settings › Resources › Advanced › Disk image location`). Troubleshooting copy needs exact commands and paths, not abstract descriptions.

- Keep one breadcrumb separator for UI navigation and menu paths across a project. When the project has no convention yet, use spaced ` › ` (U+203A, e.g. `Settings › General › Storage` or `设置 › 通用 › 存储空间`) rather than ASCII `>` or arrows.

## Explaining commands and configuration

Keep explanations separate from action-only procedures.

- 命令、配置、代码不要只贴结果，要解释关键参数、关键路径和为什么这么改
