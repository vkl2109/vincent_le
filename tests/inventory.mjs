import ts from "typescript";
import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
export const endpoints = new Set();
function values(expr) {
  if (ts.isConditionalExpression(expr))
    return [...values(expr.whenTrue), ...values(expr.whenFalse)];
  if (ts.isStringLiteralLike(expr)) return [expr.text];
  if (
    ts.isTemplateExpression(expr) &&
    expr.templateSpans.length === 1 &&
    !expr.templateSpans[0].literal.text
  )
    return [expr.head.text + ":id"];
  throw Error("Unknown route expression " + expr.getText());
}
function inspect(node) {
  if (ts.isCallExpression(node)) {
    const name = node.expression.getText();
    if (name.endsWith(".functions.invoke")) {
      const [path, opts] = node.arguments;
      const paths = values(path);
      const method = opts?.properties.find(
        (p) => p.name?.getText() === "method",
      );
      const methods = method ? values(method.initializer) : ["POST"];
      assert.equal(paths.length, methods.length);
      paths.forEach((p, i) => {
        assert.ok(p.startsWith("api/"));
        endpoints.add(methods[i] + " " + p.slice(4));
      });
    }
    if (name === "fetch")
      throw Error("Register new fetch in coverage: " + node.getText());
  }
  ts.forEachChild(node, inspect);
}
for (const file of readdirSync("src", { recursive: true })
  .map((f) => "src/" + f)
  .filter(
    (p) =>
      !/(^|\/)(node_modules|dist|tests|\.git|ios)\//.test(p) &&
      /\.tsx?$/.test(p) &&
      !p.includes("vite.config"),
  )) {
  inspect(
    ts.createSourceFile(
      file,
      readFileSync(file, "utf8"),
      ts.ScriptTarget.Latest,
      true,
    ),
  );
}
assert.ok(endpoints.size);
