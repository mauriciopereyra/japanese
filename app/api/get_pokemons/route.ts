import { NextRequest, NextResponse } from "next/server";
import pool from "../../lib/db";

export async function POST(req: NextRequest) {
// export async function GET(req: NextRequest) {
  try {
    const { owner } = await req.json();

    if (owner === undefined) {
      return NextResponse.json({ error: "Faltan datos" }, { status: 400 });
    }

    // Obtener pokemons capturados en los últimos 30 días para este owner
    const { rows } = await pool.query(
      `SELECT * 
       FROM pokemon 
       WHERE owner = $1 
         AND captured_date >= NOW() - INTERVAL '30 days'`,
      [owner]
    );


    return NextResponse.json(rows, { status: 200 });

  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: error.message || "Error interno" }, { status: 500 });
  }
}
