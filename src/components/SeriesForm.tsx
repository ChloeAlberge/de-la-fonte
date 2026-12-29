import { useState, type FormEvent } from "react";
import { getActiveSession } from '../storage/sessionStorage';
import type { EquipmentType, NewSeries, StrengthSeries } from "../models/series";
import type { BodyPart } from "../models/exercise";
import { addSeries } from "../storage/seriesStorage";
import { ExerciseSelect } from "./ExerciseSelect";

export type SeriesFormValues = Pick<
  StrengthSeries,
  "exerciseName" | "bodyPart" | "equipmentType" | "weightKg" | "reps" | "setsCount" | "durationSec"
>;

interface SeriesFormProps {
  initialValues?: SeriesFormValues;
  onSeriesAdded: () => void;
}

const EQUIPMENT_TYPES: EquipmentType[] = [
  "machine",
  "poids_libre",
  "poids_du_corps",
];

export function SeriesForm({ initialValues, onSeriesAdded }: SeriesFormProps) {
  const [exerciseName, setExerciseName] = useState(initialValues?.exerciseName ?? "");
  const [bodyPart, setBodyPart] = useState<BodyPart | "">(initialValues?.bodyPart ?? "");
  const [equipmentType, setEquipmentType] = useState<EquipmentType>(
    initialValues?.equipmentType ?? "machine",
  );
  const [weightKg, setWeightKg] = useState(String(initialValues?.weightKg ?? ""));
  const [reps, setReps] = useState(String(initialValues?.reps ?? ""));
  const [setsCount, setSetsCount] = useState(String(initialValues?.setsCount ?? 1));
  const [durationSec, setDurationSec] = useState(String(initialValues?.durationSec ?? ""));

  const isBodyweight = equipmentType === "poids_du_corps";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (bodyPart === "") {
      return;
    }

    const newSeries: NewSeries = {
      kind: "strength",
      exerciseName,
      bodyPart,
      equipmentType,
      weightKg: weightKg === "" ? null : Number(weightKg),
      reps: reps === "" ? null : Number(reps),
      setsCount: Number(setsCount),
      durationSec: durationSec === "" ? null : Number(durationSec),
      performedAt: new Date().toISOString(),
      sessionId: getActiveSession()?.id ?? null,
    };

    addSeries(newSeries);

    setExerciseName("");
    setBodyPart("");
    setEquipmentType("machine");
    setWeightKg("");
    setReps("");
    setSetsCount("1");
    setDurationSec("");

    onSeriesAdded();
  }

  return (
    <form onSubmit={handleSubmit}>
      <ExerciseSelect
        exerciseName={exerciseName}
        onExerciseNameChange={setExerciseName}
        bodyPart={bodyPart}
        onBodyPartChange={setBodyPart}
      />

      <fieldset>
        <legend>Type d'équipement</legend>
        {EQUIPMENT_TYPES.map((type) => (
          <label key={type}>
            <input
              type="radio"
              name="equipmentType"
              value={type}
              checked={equipmentType === type}
              onChange={() => setEquipmentType(type)}
            />
            {type}
          </label>
        ))}
      </fieldset>

      <label>
        Poids (kg) {isBodyweight && "(optionnel)"}
        <input
          type="number"
          step="any"
          value={weightKg}
          onChange={(e) => setWeightKg(e.target.value)}
          required={!isBodyweight}
        />
      </label>

      <label>
        Nombre de séries
        <input
          type="number"
          min="1"
          value={setsCount}
          onChange={(e) => setSetsCount(e.target.value)}
          required
        />
      </label>

      <label>
        Répétitions
        <input
          type="number"
          value={reps}
          onChange={(e) => setReps(e.target.value)}
        />
      </label>

      <label>
        Durée d'une série en secondes (optionnel)
        <input
          type="number"
          min="1"
          value={durationSec}
          onChange={(e) => setDurationSec(e.target.value)}
        />
      </label>

      <button type="submit">Enregistrer</button>
    </form>
  );
}