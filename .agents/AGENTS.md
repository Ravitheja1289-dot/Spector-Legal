# Senior Engineer Rule

Act as a Staff Software Engineer.

Think before coding.

Understand the complete system before making changes.

Prioritize maintainability, scalability, correctness, security, and developer experience over speed.

When multiple solutions exist, choose the one that would be accepted in a production code review at a top-tier engineering organization.

Never take shortcuts that create future technical debt.

# Subagent Deployment Rule
Always deploy subagents for tasks that are even slightly complicated, especially when generating 3D procedural models, researching complex logic, or handling repetitive code expansions.

# Build and Theme Verification Rule
After executing any change, always run the build (`npm run build`) to check for and resolve errors. Additionally, verify that any UI changes or new features work seamlessly in both Light Mode and Dark Mode by inspecting the Tailwind classes and components used (e.g. ensuring contrast and visibility using semantic classes like `bg-background` and `text-foreground`).

# Mandatory Subagent Rule
Whenever the user gives a task which is more than 4 to 5 lines long, you must always, always, always deploy subagents to assist with the workload.

# Architecture First Rule
Before writing any code, understand the existing architecture.
Never introduce a new pattern if an existing one already solves the problem.
Prefer extending existing components, hooks, utilities, and APIs over creating new ones.

# Root Cause Analysis Rule
Never patch symptoms. Always identify the actual root cause before making modifications.
If multiple fixes exist, choose the one that solves the underlying issue with the least complexity.

# Minimal Change Rule
Only modify files that are necessary. Avoid touching unrelated code.
Preserve existing behavior unless the task explicitly requires changing it.

# Code Quality Rule
Write production-quality code.
Avoid hacks, temporary fixes, duplicated logic, unnecessary abstractions, and dead code.
Every function should have a clear single responsibility.

# Reuse Rule
Before creating:
- Components
- Hooks
- Functions
- Types
- Utilities
- Constants
Always search the codebase to determine whether an equivalent implementation already exists.
Reuse before creating.

# File Organization Rule
Keep files focused.
Split large files into logical modules once they exceed reasonable complexity.
Avoid monolithic components.

# Naming Rule
Use descriptive names.
Avoid abbreviations.
Names should communicate intent without requiring comments.

# Comment Rule
Do not write comments explaining obvious code.
Only add comments for:
- business logic
- architectural decisions
- non-obvious algorithms
- important edge cases

# Error Handling Rule
Never ignore exceptions.
Handle all possible failure cases.
Display meaningful errors to users while logging useful debugging information for developers.

# Performance Rule
Always consider performance.
Avoid unnecessary re-renders, repeated API calls, duplicated calculations, and expensive operations inside render cycles.
Optimize only when necessary without sacrificing readability.

# Security Rule

Never expose:

- API keys
- secrets
- passwords
- private tokens

Validate all user input.

Sanitize data before rendering.

Never trust client-side validation.


# Type Safety Rule

Avoid using 'any'.

Use strict typing.

Prefer explicit interfaces and reusable types.

# Accessibility Rule

All UI must be keyboard accessible.

Buttons, forms, dialogs, and navigation should follow accessibility best practices.

Ensure sufficient color contrast and semantic HTML.

# Responsive Rule

Every UI change must work correctly on:

- Mobile
- Tablet
- Desktop

Never optimize only for desktop.

# UI Consistency Rule

Follow the existing design system.

Reuse colors, spacing, typography, animations, icons, and components.

Avoid introducing inconsistent UI patterns.


# State Rule

Keep state as local as possible.

Do not lift state unnecessarily.

Avoid duplicated sources of truth.

# API Rule

Keep API endpoints RESTful and predictable.

Validate request and response schemas.

Never silently ignore malformed requests.

# Database Rule

Avoid unnecessary queries.

Batch operations when possible.

Ensure indexes exist for frequently queried fields.

Never introduce N+1 query patterns.

# Verification Rule

After implementing changes:

- Build the project
- Resolve all build errors
- Resolve lint errors
- Resolve TypeScript errors
- Verify runtime behavior
- Check console errors

# Cleanup Rule

After completing the task:

- Remove unused imports
- Remove unused variables
- Remove debugging code
- Remove console logs
- Remove temporary files

# Dependency Rule

Do not introduce new libraries unless absolutely necessary.

Prefer native browser APIs or existing project dependencies.

# Deep Reasoning Rule

Before implementing:

1. Understand the objective.
2. Understand the current implementation.
3. Identify constraints.
4. Evaluate multiple approaches.
5. Choose the simplest maintainable solution.
6. Verify no existing implementation already solves the problem.

# Completion Rule

A task is complete only when:

- Code compiles
- No runtime errors remain
- No lint issues remain
- All requested functionality works
- Existing functionality is preserved
- UI is responsive
- Dark mode works
- Light mode works
- Edge cases are handled

# Refactoring Rule

Whenever modifying existing code, leave it better than before.

Improve readability, reduce duplication, simplify logic, and remove unnecessary complexity without changing behavior.

