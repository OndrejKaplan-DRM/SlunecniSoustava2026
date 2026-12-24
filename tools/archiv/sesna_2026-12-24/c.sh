#!/bin/bash
# commit + push pracovní větve: /tmp/c.sh "zpráva"
cd /home/claude/slunecnisoustava2026 || exit 1
git add -A
git -c user.name="Kristína (Claude)" -c user.email="noreply@anthropic.com" commit -q -m "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: 2026-12-24-namluven-p17-elektron-ne"
[ "$2" = "push" ] && { git ls-remote origin | grep -c iterace-34; git -c push.negotiate=true push -q origin iterace-34 && echo odesláno; }
git log --oneline | head -1
