import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import dbConnect from "@/lib/mongodb";
import Bouquet from "@/models/Bouquet";

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();
    const { recipient, sender, message, flowers, mode } = body;

    if (!recipient || !sender || !message || !flowers || flowers.length === 0) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const id = uuidv4();
    const bouquet = await Bouquet.create({
      id,
      recipient,
      sender,
      message,
      flowers,
      mode: mode || "color",
    });

    return NextResponse.json({ id: bouquet.id }, { status: 201 });
  } catch (err) {
    console.error("POST /api/bouquet error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      // Return all bouquets for garden page (latest 50)
      const bouquets = await Bouquet.find({})
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();
      return NextResponse.json({ bouquets });
    }

    const bouquet = await Bouquet.findOne({ id }).lean();
    if (!bouquet) {
      return NextResponse.json({ error: "Bouquet not found" }, { status: 404 });
    }

    return NextResponse.json({ bouquet });
  } catch (err) {
    console.error("GET /api/bouquet error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
