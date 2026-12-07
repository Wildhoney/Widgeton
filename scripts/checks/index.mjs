import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { parse } from "@babel/parser";
const errors = [];
async function inspect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (["node_modules", "ios", "android", ".expo"].includes(entry.name))
      continue;
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await inspect(file);
      continue;
    }
    if (!/\.[cm]?[jt]sx?$/.test(entry.name)) continue;
    if (!/^(index|utils|types)\.(ts|tsx|js|jsx)$/.test(entry.name))
      errors.push(`${file}: use index, utils, or types`);
    const ast = parse(await readFile(file, "utf8"), {
      sourceType: "module",
      plugins: ["typescript", "jsx"],
    });
    const components = new Set();
    function walk(node) {
      if (!node || typeof node !== "object") return;
      if (
        [
          "TSTypeAliasDeclaration",
          "TSInterfaceDeclaration",
          "TSEnumDeclaration",
        ].includes(node.type) &&
        entry.name !== "types.ts"
      )
        errors.push(`${file}: move ${node.id.name} to types.ts`);
      if (
        node.type === "FunctionDeclaration" &&
        /^[A-Z]/.test(node.id?.name ?? "")
      )
        components.add(node.id.name);
      if (
        node.type === "VariableDeclarator" &&
        /^[A-Z]/.test(node.id?.name ?? "") &&
        [
          "ArrowFunctionExpression",
          "FunctionExpression",
          "CallExpression",
        ].includes(node.init?.type) &&
        !["Stack"].includes(node.id.name)
      ) {
        const call = node.init?.callee?.name;
        if (
          node.init.type !== "CallExpression" ||
          ["memo", "forwardRef"].includes(call)
        )
          components.add(node.id.name);
      }
      for (const [key, value] of Object.entries(node)) {
        if (["loc", "start", "end", "extra"].includes(key)) continue;
        if (Array.isArray(value)) value.forEach(walk);
        else if (value && typeof value === "object") walk(value);
      }
    }
    walk(ast);
    if (components.size > 1)
      errors.push(
        `${file}: multiple components (${[...components].join(", ")})`,
      );
  }
}
await inspect("src");
await inspect("example");
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else console.log("Source structure checks passed.");
