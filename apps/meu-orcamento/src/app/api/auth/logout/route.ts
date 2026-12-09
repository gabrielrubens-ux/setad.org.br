import { destruirSessao } from "@/lib/session";
import { jsonOk, exigirCsrf, tratarErro, jsonErro } from "@/lib/api";

export async function POST(req: Request) {
  try {
    exigirCsrf(req);
    await destruirSessao();
    return jsonOk({ ok: true });
  } catch (err) {
    if (err instanceof Error && "status" in err) {
      return jsonErro(err.message, (err as { status: number }).status);
    }
    return tratarErro(err);
  }
}
