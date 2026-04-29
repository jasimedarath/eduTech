# EduTech Prompt Template (Low Token)

Use this template when asking any AI assistant to change this project.

## Copy/Paste Prompt

You are editing the EduTech Next.js full-stack repo.
Read AI_CONTEXT_MIN.md first and treat it as architecture truth.

Task:
[describe exact change in 1-3 lines]

Constraints:
- Open only files necessary for this task.
- Keep role-based auth and scope checks intact.
- Do not refactor unrelated code.
- Keep API validation on the server side.
- Follow existing UI patterns/components.

Expected output:
1. Files changed
2. Short explanation of logic changes
3. Any security/auth impact
4. Manual test steps

If information is missing:
- Ask at most 2 focused questions.
- Otherwise proceed with safe defaults.

## Ultra-Short Variant

Use AI_CONTEXT_MIN.md.
Implement: [task].
Touch minimal files only.
Preserve auth/role/scope behavior.
Return changed files + test steps.AI_PROMPT_TEMPLATE.md
