import React, {useEffect, useMemo, useState} from 'react';
import styles from './styles.module.css';

const STORAGE_KEY = 'family-manual:first-24-hours-checklist:v1';

const STAGES = [
  {
    id: 'where',
    title: '1. Establish what happened and where',
    description: 'Choose the pathway that matches the circumstances. Not every task will apply.',
    items: [
      {id: 'where-confirmed', label: 'Establish whether the death occurred during hospital admission, at home or elsewhere.'},
      {id: 'where-medical-confirmation', label: 'If the person is unresponsive or death has not been medically confirmed, call emergency services.'},
      {id: 'where-medico-legal', label: 'Consider whether the death was sudden, accidental, suspicious or otherwise requires police or medico-legal procedures.'},
      {id: 'where-authority', label: 'Identify the treating doctor, hospital team or relevant authority responsible for explaining the next steps.'},
    ],
  },
  {
    id: 'formalities',
    title: '2. Complete immediate formalities',
    description: 'Ask the hospital or doctor which documents and reporting steps apply to this case.',
    items: [
      {id: 'formalities-doctor', label: 'Speak to the treating doctor or hospital administrative desk about medical certification.'},
      {id: 'formalities-form', label: 'Ask which Medical Certificate of Cause of Death form applies (Form 4 or Form 4A, where relevant).'},
      {id: 'formalities-release', label: 'Ask the hospital or authorities to explain the body-release procedure and required documents.'},
      {id: 'formalities-police', label: 'Ask whether police documentation or a No Objection Certificate is required in this particular case.'},
      {id: 'formalities-registration', label: 'Confirm who will report the death to the local Registrar and how to obtain the municipal Death Certificate.'},
      {id: 'formalities-papers', label: 'Keep the medical certificate, hospital papers, release documents and receipts together.'},
    ],
  },
  {
    id: 'last-rites',
    title: '3. Arrange the funeral or last rites',
    description: 'Confirm the family’s preference, practical arrangements and total charges before booking.',
    items: [
      {id: 'rites-choice', label: 'Confirm whether the family plans cremation, burial or another community-specific arrangement.'},
      {id: 'rites-provider', label: 'Contact the relevant community authority or a publicly listed service provider, if needed.'},
      {id: 'rites-transport', label: 'Arrange transport and confirm the collection and destination details.'},
      {id: 'rites-mortuary', label: 'If arrangements are delayed, ask about mortuary or freezer facilities, duration and charges.'},
      {id: 'rites-cost', label: 'Confirm what is included in the price and whether any additional charges may apply.'},
    ],
  },
  {
    id: 'coordination',
    title: '4. Keep coordination manageable',
    description: 'One primary coordinator is enough. A helper is optional, not a requirement.',
    items: [
      {id: 'coordination-notes', label: 'Keep one running note of calls, instructions and pending tasks.'},
      {id: 'coordination-folder', label: 'Keep important paperwork and receipts together in one folder.'},
      {id: 'coordination-helper', label: 'If a trusted helper is available, assign one specific task rather than creating a large group.'},
    ],
  },
  {
    id: 'later',
    title: '5. Identify what can wait',
    description: 'Move non-urgent estate and financial administration to the relevant later guides.',
    items: [
      {id: 'later-guides', label: 'Note the later tasks: succession, legal heir process, banks, insurance, pension, EPF and property transfer.'},
      {id: 'later-documents', label: 'Store the paperwork from the first 24 hours safely for use in later processes.'},
    ],
  },
];

const ALL_ITEM_IDS = new Set(STAGES.flatMap((stage) => stage.items.map((item) => item.id)));

function readSavedProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {completed: [], storageAvailable: true};
    }

    const parsed = JSON.parse(raw);
    const savedIds = Array.isArray(parsed) ? parsed : parsed?.completed;
    if (!Array.isArray(savedIds)) {
      return {completed: [], storageAvailable: true};
    }

    return {
      completed: [...new Set(savedIds.filter((id) => typeof id === 'string' && ALL_ITEM_IDS.has(id)))],
      storageAvailable: true,
    };
  } catch {
    return {completed: [], storageAvailable: false};
  }
}

export default function First24HoursChecklist() {
  const [completed, setCompleted] = useState([]);
  const [ready, setReady] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const saved = readSavedProgress();
    setCompleted(saved.completed);
    setStorageAvailable(saved.storageAvailable);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
      setStorageAvailable(true);
    } catch {
      setStorageAvailable(false);
    }
  }, [completed, ready]);

  const totalItems = useMemo(
    () => STAGES.reduce((total, stage) => total + stage.items.length, 0),
    [],
  );
  const completedCount = completed.length;
  const progress = totalItems === 0 ? 0 : Math.round((completedCount / totalItems) * 100);

  function toggleItem(itemId) {
    setCompleted((current) =>
      current.includes(itemId)
        ? current.filter((id) => id !== itemId)
        : [...current, itemId],
    );
    setMessage('');
  }

  function resetChecklist() {
    if (!window.confirm('Reset all saved checklist progress on this browser?')) return;

    setCompleted([]);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      setStorageAvailable(true);
      setMessage('Checklist progress has been reset.');
    } catch {
      setStorageAvailable(false);
      setMessage('Progress was cleared for this page, but browser storage could not be updated.');
    }
  }

  return (
    <section className={styles.checklist} aria-labelledby="first-24-hours-checklist-title">
      <div className={styles.summary}>
        <div className={styles.summaryTop}>
          <div>
            <h2 id="first-24-hours-checklist-title" className={styles.title}>
              Your checklist
            </h2>
            <p className={styles.summaryText}>
              {ready ? `${completedCount} of ${totalItems} tasks completed` : 'Loading saved progress…'}
            </p>
          </div>
          <span className={styles.percent} aria-label={`${progress}% complete`}>
            {progress}%
          </span>
        </div>
        <div
          className={styles.progressTrack}
          role="progressbar"
          aria-label="Checklist progress"
          aria-valuemin={0}
          aria-valuemax={totalItems}
          aria-valuenow={completedCount}
        >
          <div className={styles.progressFill} style={{width: `${progress}%`}} />
        </div>
      </div>

      {!storageAvailable && (
        <p className={styles.storageWarning} role="status">
          Browser storage is unavailable. You can still use the checklist while this page remains open, but progress may not be saved after you leave.
        </p>
      )}

      <div className={styles.stages}>
        {STAGES.map((stage) => {
          const stageCompleted = stage.items.filter((item) => completed.includes(item.id)).length;
          return (
            <fieldset className={styles.stage} key={stage.id} disabled={!ready}>
              <legend className={styles.stageTitle}>
                <span>{stage.title}</span>
                <span className={styles.stageCount}>{stageCompleted}/{stage.items.length}</span>
              </legend>
              <p className={styles.stageDescription}>{stage.description}</p>
              <div className={styles.items}>
                {stage.items.map((item) => {
                  const checked = completed.includes(item.id);
                  const inputId = `fm-checklist-${item.id}`;
                  return (
                    <label
                      className={`${styles.item} ${checked ? styles.itemChecked : ''}`}
                      htmlFor={inputId}
                      key={item.id}
                    >
                      <input
                        id={inputId}
                        className={styles.checkbox}
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleItem(item.id)}
                      />
                      <span className={styles.itemText}>{item.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          );
        })}
      </div>

      <div className={styles.footer}>
        <p className={styles.storageNote}>
          Progress is saved locally in this browser on this device. It is not synced to another device or sent to Family Manual. Anyone using the same unlocked browser profile may be able to see it. Private browsing or clearing browser/site data may erase saved progress.
        </p>
        <button className={styles.resetButton} type="button" onClick={resetChecklist} disabled={!ready}>
          Reset checklist
        </button>
      </div>
      <p className={styles.liveMessage} role="status" aria-live="polite">{message}</p>
    </section>
  );
}
