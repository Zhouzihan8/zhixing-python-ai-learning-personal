const cdn = "https://cdn.jsdelivr.net/pyodide/v314.0.7/full/";
const indexURL = new URL(self.location.href).searchParams.has("backup")
  ? cdn : new URL("./runtime/", self.location.href).href;
const pyodideReady = import(indexURL + "pyodide.mjs").then(({ loadPyodide }) =>
  loadPyodide({ indexURL, packageBaseUrl: cdn })
);
const encoder = new TextEncoder();
const decoder = new TextDecoder();

pyodideReady.then(() => self.postMessage({ type: "ready" })).catch(error => {
  self.postMessage({ type: "fatal", error: String(error) });
});

function safeRelativePath(name) {
  const normalized = String(name).replaceAll("\\", "/");
  const parts = normalized.split("/");
  if (!normalized || normalized.startsWith("/") || parts.some(part => !part || part === "." || part === "..")) {
    throw new Error("课程文件路径无效：" + name);
  }
  return normalized;
}

function removeTree(pyodide, path) {
  const fs = pyodide.FS;
  for (const name of fs.readdir(path)) {
    if (name === "." || name === "..") continue;
    const child = `${path}/${name}`;
    const stat = fs.stat(child);
    if (fs.isDir(stat.mode)) removeTree(pyodide, child);
    else fs.unlink(child);
  }
  fs.rmdir(path);
}

function collectFiles(pyodide, path, files, root = path) {
  const fs = pyodide.FS;
  for (const name of fs.readdir(path)) {
    if (name === "." || name === "..") continue;
    const child = `${path}/${name}`;
    const stat = fs.stat(child);
    if (fs.isDir(stat.mode)) {
      collectFiles(pyodide, child, files, root);
      continue;
    }
    if (!/\.(json|txt|csv)$/i.test(name) || stat.size > 100000) continue;
    const relative = child.slice(root.length + 1);
    files[relative] = decoder.decode(fs.readFile(child));
  }
}

self.onmessage = async event => {
  const { id, code, stdin = "", files = {}, hideInputPrompts = false } = event.data || {};
  let pyodide;
  let runDirectory;
  const output = { stdout: [], stderr: [] };
  try {
    pyodide = await pyodideReady;
    await pyodide.loadPackagesFromImports(code);
    runDirectory = `/tmp/zhixing-${id}-${Date.now()}`;
    pyodide.FS.mkdirTree(runDirectory);

    for (const [name, content] of Object.entries(files)) {
      const relative = safeRelativePath(name);
      const target = `${runDirectory}/${relative}`;
      const parent = target.slice(0, target.lastIndexOf("/"));
      pyodide.FS.mkdirTree(parent);
      pyodide.FS.writeFile(target, encoder.encode(String(content)));
    }

    const scriptPath = `${runDirectory}/experiment.py`;
    pyodide.FS.writeFile(scriptPath, encoder.encode(String(code)));
    pyodide.FS.chdir(runDirectory);
    const inputText = String(stdin).replace(/\r\n/g, "\n");
    const inputLines = inputText === "" ? [] : inputText.split("\n");
    pyodide.setStdin({ stdin: () => inputLines.length ? inputLines.shift() : null, isatty: false });
    pyodide.setStdout({ batched: text => output.stdout.push(text) });
    pyodide.setStderr({ batched: text => output.stderr.push(text) });

    const namespace = await pyodide.runPythonAsync(
      `def _zhixing_run(script_path, run_directory, hide_input_prompts):
    import builtins
    import runpy
    import sys

    original_path = sys.path[:]
    original_input = builtins.input
    sys.path.insert(0, run_directory)
    try:
        if hide_input_prompts:
            builtins.input = lambda prompt="": original_input()
        return runpy.run_path(script_path, run_name="__main__")
    finally:
        builtins.input = original_input
        sys.path[:] = original_path
        for name, module in tuple(sys.modules.items()):
            origin = getattr(module, "__file__", None)
            if isinstance(origin, str) and origin.startswith(run_directory + "/"):
                sys.modules.pop(name, None)

_zhixing_run(${JSON.stringify(scriptPath)}, ${JSON.stringify(runDirectory)}, ${hideInputPrompts ? "True" : "False"})`
    );
    namespace?.destroy?.();
    const generated = {};
    collectFiles(pyodide, runDirectory, generated);
    self.postMessage({ id, result: { stdout: output.stdout.join("\n"), stderr: output.stderr.join("\n"), exitCode: 0, files: generated } });
  } catch (error) {
    self.postMessage({ id, result: { stdout: output.stdout.join("\n"), stderr: output.stderr.join("\n"), error: String(error), exitCode: 1, files: {} } });
  } finally {
    if (pyodide && runDirectory) {
      try { pyodide.FS.chdir("/"); removeTree(pyodide, runDirectory); } catch { /* the worker is discarded on timeout */ }
    }
  }
};
