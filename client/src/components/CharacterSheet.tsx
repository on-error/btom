import { Character } from '../lib/api';

interface CharacterSheetProps {
  characters: Character[];
}

export default function CharacterSheet({ characters }: CharacterSheetProps) {
  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Character Sheet</h2>
      
      {characters.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <p className="mb-2">No characters generated yet.</p>
          <p className="text-sm">Click "Generate Characters" in the top bar to extract characters from the first scene.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {characters.map((character) => (
            <div
              key={character.id}
              className="bg-gray-50 border border-gray-200 rounded-lg p-4"
            >
              <h3 className="font-semibold text-gray-900 mb-2">{character.name}</h3>
              <p className="text-sm text-gray-700 leading-relaxed">
                {character.visualDescription}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

