import { NextResponse } from "next/server";
import { Visitor, syncDatabase } from "@/models";

function getIstDateString() {
  const now = new Date();
  const istTime = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const year = istTime.getFullYear();
  const month = String(istTime.getMonth() + 1).padStart(2, "0");
  const day = String(istTime.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export async function GET() {
  try {
    await syncDatabase();
    const today = getIstDateString();

    const [totalVisitors, todayVisitors, recentVisitors, todayVisitorsList] = await Promise.all([
      Visitor.count(),
      Visitor.count({ where: { visit_date: today } }),
      Visitor.findAll({
        order: [["updated_at", "DESC"]],
        limit: 50,
      }),
      Visitor.findAll({
        where: { visit_date: today },
        order: [["updated_at", "DESC"]],
        limit: 50,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        totalVisitors,
        todayVisitors,
        todayDate: today,
        recentVisitors: recentVisitors.map((v) => v.toJSON()),
        todayVisitorsList: todayVisitorsList.map((v) => v.toJSON()),
      },
    });
  } catch (error) {
    console.error("[Visitors GET Error]:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to fetch visitor stats" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await syncDatabase();
    const body = await request.json().catch(() => ({}));
    const visitorId =
      body.visitorId ||
      `anon_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    const pagePath = String(body.pagePath || "/").slice(0, 255);
    const today = getIstDateString();

    const forwardedFor = request.headers.get("x-forwarded-for");
    const ipAddress = forwardedFor
      ? forwardedFor.split(",")[0].trim().slice(0, 100)
      : request.headers.get("x-real-ip")?.slice(0, 100) || "Unknown";
    const userAgent = (request.headers.get("user-agent") || body.userAgent || "Unknown").slice(0, 500);

    const [visitor, created] = await Visitor.findOrCreate({
      where: {
        visitor_id: visitorId,
        visit_date: today,
      },
      defaults: {
        visitor_id: visitorId,
        visit_date: today,
        page_path: pagePath,
        ip_address: ipAddress,
        user_agent: userAgent,
      },
    });

    if (!created) {
      await visitor.update({
        page_path: pagePath,
        ip_address: ipAddress,
        user_agent: userAgent,
      });
    }

    return NextResponse.json({
      success: true,
      created,
      visitorId,
      visitDate: today,
    });
  } catch (error) {
    console.error("[Visitors POST Error]:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to record visit" },
      { status: 500 }
    );
  }
}
