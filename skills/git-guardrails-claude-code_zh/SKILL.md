---
name: git-guardrails-claude-code_zh
description: "[中文] 为 Claude Code 配置安全钩子（Hooks），在执行危险 git 命令（如 push、reset --hard、clean、branch -D 等）前进行拦截。"
disable-model-invocation: true
---

# 配置 Git 安全护栏（Setup Git Guardrails）

配置一个 `PreToolUse` Hook，在 Claude 执行危险的 git 命令之前对其进行拦截和阻止。

## 会被拦截的命令

- `git push`（所有变体，包括 `--force`）
- `git reset --hard`
- `git clean -f` / `git clean -fd`
- `git branch -D`
- `git checkout .` / `git restore .`

命令被拦截时，Claude 会收到一条提示消息，告知其没有权限执行这些命令。

## 配置步骤

### 1. 询问生效范围

询问用户：仅针对**当前项目**安装（`.claude/settings.json`），还是针对**所有项目**全局安装（`~/.claude/settings.json`）？

### 2. 复制 Hook 脚本

内置脚本位于：[scripts/block-dangerous-git.sh](scripts/block-dangerous-git.sh)

根据用户选择的范围将其复制到目标路径：

- **项目级**：`.claude/hooks/block-dangerous-git.sh`
- **全局**：`~/.claude/hooks/block-dangerous-git.sh`

使用 `chmod +x` 为脚本添加可执行权限。

### 3. 将 Hook 写入配置文件

将以下配置添加到对应的设置文件中：

**项目级**（`.claude/settings.json`）：

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/block-dangerous-git.sh"
          }
        ]
      }
    ]
  }
}
```

**全局**（`~/.claude/settings.json`）：

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "~/.claude/hooks/block-dangerous-git.sh"
          }
        ]
      }
    ]
  }
}
```

如果设置文件已存在，请将该 Hook 合并到现有的 `hooks.PreToolUse` 数组中，切勿覆盖其他已有配置。

### 4. 询问是否需要自定义

询问用户是否需要在拦截列表中新增或移除某些命令模式，并相应编辑已复制的脚本。

### 5. 验证配置

运行一次快速测试：

```bash
echo '{"tool_input":{"command":"git push origin main"}}' | <path-to-script>
```

预期结果：以退出码 `2` 退出，并在 stderr 输出一条 `BLOCKED` 拦截消息。
