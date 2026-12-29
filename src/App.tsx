import { useState } from "react";
import { SeriesForm } from "./components/SeriesForm";
import { CardioForm } from "./components/CardioForm";
import { ActiveSessionBar } from "./components/ActiveSessionBar";
import { ProgramSessionPanel } from "./components/ProgramSessionPanel";
import { HistoryPage } from "./components/HistoryPage";
import { Modal } from "./components/Modal";
import { NavBar } from "./components/NavBar";
import { PixelLifter } from "./components/PixelLifter";
import { usePage } from "./device/usePage";
import type { Program } from "./models/program";
import { getAllPrograms } from "./storage/programStorage";
import { getAllSeries } from "./storage/seriesStorage";
import {
  endSession,
  getActiveSession,
  getAllSessions,
  startSession,
} from "./storage/sessionStorage";
import { FrequencyView } from "./components/FrequencyView";
import { StatsSummary } from "./components/StatsSummary";
import { BackupSection } from "./components/BackupSection";
import { ProfileSection } from "./components/ProfileSection";
import { ProgramSection } from "./components/ProgramSection";
import "./App.css";

function App() {
  const page = usePage();
  const [allSeries, setAllSeries] = useState(() => getAllSeries());
  const [programs, setPrograms] = useState(() => getAllPrograms());
  const [activeSession, setActiveSession] = useState(() => getActiveSession());
  const [entryType, setEntryType] = useState<"strength" | "cardio">("strength");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [importCount, setImportCount] = useState(0);

  function refreshSeries() {
    setAllSeries(getAllSeries());
  }

  function handleImported() {
    refreshSeries();
    setPrograms(getAllPrograms());
    setImportCount((count) => count + 1);
  }

  function handleSessionStart(program?: Program) {
    setActiveSession(startSession(program));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSessionEnd() {
    if (!activeSession) return;

    endSession(activeSession.id);
    setActiveSession(null);
  }

  const activeProgram = programs.find((p) => p.id === activeSession?.programId);

  function handleSeriesAdded() {
    refreshSeries();
    setIsModalOpen(false);
  }

  return (
    <>
      <header className="app-header">
        <h1>
          De la Fonte <PixelLifter />
        </h1>
      </header>
      {/* Toujours montée, seulement masquée : le chrono continue sur les autres pages */}
      <main hidden={page !== "seance"}>
        <ActiveSessionBar
          session={activeSession}
          onStart={() => handleSessionStart()}
          onEnd={handleSessionEnd}
        />

        {activeSession && activeProgram && (
          <ProgramSessionPanel
            program={activeProgram}
            sessionId={activeSession.id}
            series={allSeries}
            onSeriesAdded={refreshSeries}
          />
        )}

        <div className="panel">
          <button onClick={() => setIsModalOpen(true)}>
            + Ajouter un exercice
          </button>
        </div>

        {isModalOpen && (
          <Modal onClose={() => setIsModalOpen(false)}>
            <h2>Nouvelle entrée</h2>
            <div className="modal-type-toggle">
              <button onClick={() => setEntryType("strength")}>
                Musculation
              </button>
              <button onClick={() => setEntryType("cardio")}>Cardio</button>
            </div>

            {entryType === "strength" ? (
              <SeriesForm onSeriesAdded={handleSeriesAdded} />
            ) : (
              <CardioForm onSeriesAdded={handleSeriesAdded} />
            )}
          </Modal>
        )}

        <ProgramSection
          programs={programs}
          onProgramsChanged={() => setPrograms(getAllPrograms())}
          canLaunch={activeSession === null}
          onLaunch={handleSessionStart}
        />
      </main>

      {page === "historique" && (
        <main>
          <HistoryPage
            series={allSeries}
            sessions={getAllSessions()}
            programs={programs}
            onSeriesChanged={refreshSeries}
          />
        </main>
      )}

      {page === "profil" && (
        <main>
          {/* La clé recharge le nom affiché après un import */}
          <ProfileSection key={importCount} series={allSeries} />
          <BackupSection onImported={handleImported} />
          <FrequencyView series={allSeries} />
          <StatsSummary series={allSeries} />
        </main>
      )}

      <NavBar current={page} isSessionActive={activeSession !== null} />
    </>
  );
}

export default App;
