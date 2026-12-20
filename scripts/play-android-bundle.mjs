import { execSync } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const androidDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "android");
const cmd = process.platform === "win32" ? "gradlew.bat bundleRelease" : "./gradlew bundleRelease";

execSync(cmd, { cwd: androidDir, stdio: "inherit" });