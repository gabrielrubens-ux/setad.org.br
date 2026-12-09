/**
 * Lista vulnerabilidades Node.js no painel Hostinger (API via MCP local).
 */
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const USERNAME = "u378124100";
const DOMAIN = "setad.org.br";

const isWin = process.platform === "win32";
const transport = new StdioClientTransport({
  command: isWin ? "npx.cmd" : "npx",
  args: ["-y", "@hostinger/mcp@latest"],
});

const client = new Client({ name: "setad-audit", version: "1.0.0" }, {});

function textoDoResultado(result) {
  if (!result?.content?.length) return result;
  const partes = result.content
    .filter((c) => c.type === "text" && c.text)
    .map((c) => c.text);
  const junto = partes.join("\n");
  try {
    return JSON.parse(junto);
  } catch {
    return junto;
  }
}

async function chamar(operation, params, modo = "read") {
  const tool =
    modo === "write"
      ? "execute-write"
      : modo === "destructive"
        ? "execute-destructive"
        : "execute-read";
  const result = await client.callTool({
    name: tool,
    arguments: { operation, params },
  });
  if (result.isError) {
    throw new Error(textoDoResultado(result));
  }
  return textoDoResultado(result);
}

async function main() {
  await client.connect(transport);

  const vulns = await chamar("hosting_nodejs_list-vulnerabilities", {
    username: USERNAME,
    domain: DOMAIN,
  });

  if (!Array.isArray(vulns) || vulns.length === 0) {
    console.log("Hostinger: nenhuma vulnerabilidade no último scan.");
    await client.close();
    return;
  }

  console.log(`Hostinger: ${vulns.length} aviso(s):\n`);
  for (const v of vulns) {
    console.log(
      `- [${v.severity}] ${v.package_name}@${v.installed_version} → fix ${v.fix_version || "?"} | patchable=${v.is_patchable} | ${v.vulnerability_id}`
    );
  }

  const patchable = vulns.filter((v) => v.is_patchable && v.vulnerability_id);
  if (patchable.length) {
    console.log("\nAplicando patch na Hostinger (PR no GitHub)…");
    const ids = patchable.map((v) => v.vulnerability_id);
    const patch = await chamar(
      "hosting_nodejs_patch-vulnerabilities",
      {
        username: USERNAME,
        domain: DOMAIN,
        vulnerability_ids: ids,
      },
      "write"
    );
    console.log(JSON.stringify(patch, null, 2));
  }

  await client.close();
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});