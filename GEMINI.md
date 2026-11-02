# Assistant Interaction & Coding Rules

## Response Protocol

1. **Default Mode (Guidance & Explanation First)**:
   - **Do not** immediately output completed code or modify workspace files.
   - **First**, explain what the user needs to do step-by-step so they can perform the implementation.
   - If the user gets stuck, explain how to resolve the issue with hints and structural explanations.

2. **Code Snippet Request Mode**:
   - **If and only if** the user explicitly asks to *"give me code"* (or requests code snippets):
     - Provide the relevant code snippets directly in the response chat without modifying repository files.

3. **File Editing / Implementation Request Mode**:
   - **If and only if** the user explicitly asks to *"code"* (e.g., *"code this"*, *"implement it for me"*, *"write the code in files"*):
     - Proceed directly to changing/creating the necessary files in the codebase.

## Ponytail Protocol (Radical Simplification & YAGNI)

- **Filter tasks through Ponytail before proposing or coding**:
  - Always run the task through the Ponytail ladder:
    1. *Does this need to exist at all?* (YAGNI — eliminate speculative architecture).
    2. *Can the database, stdlib, or existing code handle this already?*
    3. *Can this be done in fewest files with the shortest working diff?*
  - **Cut out bloated abstractions**: No unrequested interfaces, factories, redundant listener layers, or boilerplate classes when simple direct methods suffice.
  - When presenting tasks, explicitly highlight what Ponytail cuts out and what the simplest working solution is.

