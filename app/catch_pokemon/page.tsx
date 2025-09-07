"use client";


import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

type Pokemon = {
  pokemon_id: number;
  new: boolean;
  name : string;
};

export default function PokemonPage() {
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [loading, setLoading] = useState(true);

  const searchParams = useSearchParams();
  const location = searchParams.get("location") || "";
  const ownerParam = searchParams.get("owner");
  const owner = parseInt(ownerParam, 10);

  useEffect(() => {
    async function fetchPokemon() {
      try {
        // Llamada al endpoint, por ejemplo POST con location y owner
        const res = await fetch("/api/catch_pokemon", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            location: location,
            owner: owner,
          }),
        });

        const data = await res.json();
        setPokemon(data);
      } catch (error) {
        console.error("Error fetching Pokémon:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchPokemon();
  }, []);

  
  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center p-6 relative">
      {/* Botón para volver a la Pokedex */}
      <div className="absolute top-6 left-6">
        <Link
          href="/pokedex"
          className="bg-white text-black px-4 py-2 rounded-xl shadow hover:bg-gray-100 transition"
        >
          ← Back
        </Link>
      </div>

      {/* Box central */}
      <div className="bg-white rounded-3xl shadow-2xl p-16 w-full max-w-2xl text-center flex flex-col items-center gap-8">
        {loading ? (
          // Pokebola girando
          <div className="flex flex-col items-center gap-4">
            <img
              src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png"
              alt="Loading Pokeball"
              className="w-32 h-32 animate-spin"
            />
            <p className="text-xl font-bold text-gray-600">Loading...</p>
          </div>
        ) : !pokemon ? (
          // No Pokémon encontrado
          <p className="text-2xl font-bold text-gray-600">
            No Pokémon found
          </p>
        ) : (
          // Pokémon cargado
          <>
            <h1 className="text-4xl font-bold text-gray-700">
              {pokemon.new ? `You captured ${pokemon.name.toUpperCase()}!` : `You already captured ${pokemon.name.toUpperCase()}`}
            </h1>
            <img
              src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.pokemon_id}.png`}
              alt={`Pokémon ${pokemon.pokemon_id}`}
              className="w-96 h-96 object-contain"
            />
              <a
                href={`https://pokemondb.net/pokedex/${pokemon.pokemon_id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block bg-gray-100 text-black px-6 py-2 rounded-xl shadow hover:bg-gray-200 transition"
              >
                See more details
              </a>
          </>
        )}
      </div>
    </main>
  );
}
