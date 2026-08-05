"use client";

import { useRouter } from "next/navigation";

export default function ChooseCharacterPage() {
  const router = useRouter();

  const chooseCharacter = (owner: number) => {
    // Guardar cookie con owner
    document.cookie = `owner=${owner}; path=/; max-age=${60 * 60 * 24 * 30}`; // 30 días

    // Redirigir a la pokedex
    router.push("/pokedex");
  };

  return (
<main className="min-h-screen flex items-center justify-center bg-gray-100 p-6 top-1">
  <div className="flex flex-col sm:flex-row gap-12">
    {/* Personaje femenino */}
    <div
      className="bg-pink-200 rounded-2xl p-8 cursor-pointer hover:scale-105 transition flex flex-col items-center gap-4"
      onClick={() => chooseCharacter(1)}
    >
      <img
        src="https://play.pokemonshowdown.com/sprites/trainers/akari-isekai.png"
        alt="Fluke"
        className="w-40 h-40 object-contain"
      />
      <h2 className="text-2xl font-bold">Fluke</h2>
    </div>
    
    {/* Personaje masculino */}
    <div
      className="bg-blue-200 rounded-2xl p-8 cursor-pointer hover:scale-105 transition flex flex-col items-center gap-4"
      onClick={() => chooseCharacter(0)}
    >
      <img
        src="https://play.pokemonshowdown.com/sprites/trainers/aquagrunt-rse.png"
        alt="Mauricio"
        className="w-40 h-40 object-contain"
      />
      <h2 className="text-2xl font-bold">Mauricio</h2>
    </div>

  </div>
</main>
  );
}
