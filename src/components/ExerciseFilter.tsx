interface ExerciseFilterProps {
  exerciseNames: string[];
  selected: string | null;
  onChange: (exerciseName: string | null) => void;
}

export function ExerciseFilter({ exerciseNames, selected, onChange }: ExerciseFilterProps) {
  return (
    <>
      <h2>Progression par exercice</h2>
      <select
        aria-label="Exercice"
        value={selected ?? ''}
        onChange={(e) => onChange(e.target.value === '' ? null : e.target.value)}
      >
        <option value="">Choisir un exercice</option>
        {exerciseNames.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
    </>
  );
}