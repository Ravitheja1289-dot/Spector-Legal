
# Subagent Deployment Rule
Always deploy subagents for tasks that are even slightly complicated, especially when generating 3D procedural models, researching complex logic, or handling repetitive code expansions.

# Build and Theme Verification Rule
After executing any change, always run the build (`npm run build`) to check for and resolve errors. Additionally, verify that any UI changes or new features work seamlessly in both Light Mode and Dark Mode by inspecting the Tailwind classes and components used (e.g. ensuring contrast and visibility using semantic classes like `bg-background` and `text-foreground`).
