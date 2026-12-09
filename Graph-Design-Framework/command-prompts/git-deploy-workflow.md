# Git and Deploy Workflow

This protocol is a checklist, not a source of repository-specific remotes or build commands. Inspect the current repository, package scripts, deployment configuration, and branch protections before acting. Never infer remotes, production branches, base paths, or hosting providers from historical notes.

- Run the documented project checks before release.
- Review the diff and confirm the intended target branch and remote from current Git configuration.
- Commit only when explicitly requested; push or deploy only with explicit authorization for the destination.
- If this repository is only a design framework, do not run app build/deploy steps here.
