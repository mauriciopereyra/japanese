import { NextRequest, NextResponse } from "next/server";
import pool from "../../lib/db";

function getRandomPokemonId(excludeIds: number[]): number {
  const possibleIds = Array.from({ length: 151 }, (_, i) => i + 1)
    .filter(id => !excludeIds.includes(id));

  if (possibleIds.length === 0) {
    throw new Error("No hay Pokémon disponible");
  }

  const randomIndex = Math.floor(Math.random() * possibleIds.length);
  return possibleIds[randomIndex];
}

export async function POST(req: NextRequest) {
// export async function GET(req: NextRequest) {
  try {
    const { location, owner } = await req.json();
    // const location = 'hiragana'
    // const owner = 0

    if (!location || owner == undefined) {
      return NextResponse.json({ error: "Faltan datos" }, { status: 400 });
    }

    // Obtener pokemons capturados en los últimos 30 días para este owner y location
    const { rows } = await pool.query<{ pokemon_id: number }>(
      `SELECT pokemon_id 
       FROM pokemon 
       WHERE owner = $1 
         AND location = $2 
         AND captured_date >= NOW() - INTERVAL '30 days'`,
      [owner, location]
    );

    if (rows.length > 0) {
          // Query PokéAPI for the name
          const pokeApiRes = await fetch(`https://pokeapi.co/api/v2/pokemon/${rows[0].pokemon_id}`);
          if (!pokeApiRes.ok) {
            throw new Error("Failed to fetch Pokémon name");
          }
          const pokeData = await pokeApiRes.json();
          const pokemonName = pokeData.name; // usually lowercase English name

      // Ya hay un Pokémon activo en esta location
      return NextResponse.json({
        pokemon_id: rows[0].pokemon_id,
        new: false,
        name: pokemonName
      }, { status: 200 });
    }

    // Excluir IDs capturados por el owner en los últimos 30 días
    const { rows: allCaptured } = await pool.query<{ pokemon_id: number }>(
      `SELECT pokemon_id 
       FROM pokemon 
       WHERE owner = $1 
         AND captured_date >= NOW() - INTERVAL '30 days'`,
      [owner]
    );
    const capturedIds = allCaptured.map(r => r.pokemon_id);

    // Obtener un random Pokémon nuevo
    const randomPokemonId = getRandomPokemonId(capturedIds);

    // Insertar en la base de datos
    await pool.query(
      `INSERT INTO pokemon (owner, pokemon_id, location, captured_date)
      VALUES ($1, $2, $3, NOW())`,
      [owner, randomPokemonId, location]
    );

    // Query PokéAPI for the name
    const pokeApiRes = await fetch(`https://pokeapi.co/api/v2/pokemon/${randomPokemonId}`);
    if (!pokeApiRes.ok) {
      throw new Error("Failed to fetch Pokémon name");
    }
    const pokeData = await pokeApiRes.json();
    console.log(pokeData)
    const pokemonName = pokeData.name; // usually lowercase English name

    return NextResponse.json(
      {
        pokemon_id: randomPokemonId,
        name: pokemonName,
        new: true
      },
      { status: 200 }
    );

  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: error.message || "Error interno" }, { status: 500 });
  }
}
