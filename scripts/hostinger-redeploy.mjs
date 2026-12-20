/**
 * Dispara build Node.js no Git (main) da Hostinger para setad.org.br.
 * Requer @hostinger/mcp (OAuth na 1ª vez ou HOSTINGER_API_TOKEN no ambiente).
 */
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const DOMAIN = "setad.org.br";
const REPOSITORY = "gabrielrubens-ux/setad.org.br";
const BRANCH = "main";

const isWin = process.platform === "win32";
const transport = new StdioClientTransport({
  command: isWin ? "npx.cmd" : "npx",
  args: ["-y", "@hostinger/mcp@latest"],
});

const client = new Client({ name: "setad-redeploy", version: "1.0.0" }, {});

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
    throw new Error(typeof textoDoResultado(result) === "string"
      ? textoDoResultado(result)
      : JSON.stringify(textoDoResultado(result)));
  }
  return textoDoResultado(result);
}

function dormir(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms);
  });
}

function estadoBuild(deploy) {
  if (!deploy || typeof deploy !== "object") return null;
  return (
    deploy.buildState ||
    deploy.state ||
    (deploy.build && deploy.build.state) ||
    null
  );
}

async function main() {
  console.log("[SETAD] Conectando ao MCP Hostinger…");
  await client.connect(transport);

  console.log("[SETAD] Iniciando deploy Git →", DOMAIN, REPOSITORY + "@" + BRANCH);
  const inicio = await chamar(
    "hosting_deploy",
    {
      domain: DOMAIN,
      git: { repository: REPOSITORY, branch: BRANCH },
      type: "nodejs",
      appType: "express",
      buildScript: "build",
    },
    "destructive"
  );

  console.log("[SETAD] Resposta deploy:", JSON.stringify(inicio, null, 2));

  const buildUuid =
    inicio.buildUuid ||
    inicio.build_uuid ||
    (inicio.build && inicio.build.uuid);

  let espera = 8000;
  const maxTentativas = 36;

  for (let i = 0; i < maxTentativas; i += 1) {
    await dormir(espera);
    espera = Math.min(espera + 2000, 25000);

    const status = await chamar("hosting_get-deployment", {
      domain: DOMAIN,
      buildUuid: buildUuid || undefined,
    });

    const estado = String(estadoBuild(status) || "").toLowerCase();
    console.log("[SETAD] Build:", estado || "(aguardando…)", "— tentativa", i + 1);

    if (estado === "completed" || estado === "success" || estado === "succeeded") {
      console.log("[SETAD] Deploy concluído com sucesso.");
      await client.close();
      process.exit(0);
    }
    if (estado === "failed" || estado === "error") {
      console.error("[SETAD] Deploy falhou:", JSON.stringify(status, null, 2));
      await client.close();
      process.exit(1);
    }
  }

  console.warn("[SETAD] Timeout aguardando build; confira o hPanel (Deployments).");
  await client.close();
  process.exit(2);
}

main().catch(function (erro) {
  console.error("[SETAD] Erro:", erro.message || erro);
  process.exit(1);
});