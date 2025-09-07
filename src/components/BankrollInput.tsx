import { createSignal, Show } from "solid-js";
import { formatNumber } from "~/lib/calculator";

interface BankrollInputProps {
  bankroll: number;
  onBankrollChange: (value: number) => void;
}

export default function BankrollInput(props: BankrollInputProps) {
  const [isEditing, setIsEditing] = createSignal(false);
  const [tempValue, setTempValue] = createSignal(props.bankroll.toString());

  // const quickAmounts = [90000, 120000, 150000, 200000];

  const handleSave = () => {
    const value = parseInt(tempValue().replace(/[^0-9]/g, ""));
    if (value && value > 0) {
      props.onBankrollChange(value);
      setIsEditing(false);
    }
  };

  return (
    <div class="bankroll-section">
      <div class="bankroll-display">
        <Show
          when={!isEditing()}
          fallback={
            <div class="bankroll-edit">
              <input
                type="text"
                value={tempValue()}
                onInput={(e) => setTempValue(e.currentTarget.value)}
                placeholder="Enter bankroll"
                class="bankroll-input"
                autofocus
              />
              <div class="edit-buttons">
                <button onClick={handleSave} class="save-btn">
                  ✓
                </button>
                <button onClick={() => setIsEditing(false)} class="cancel-btn">
                  ✗
                </button>
              </div>
            </div>
          }
        >
          <div class="bankroll-value">
            <span>Bankroll: </span>
            <strong>{formatNumber(props.bankroll)} ₸</strong>
            <button
              onClick={() => {
                setTempValue(props.bankroll.toString());
                setIsEditing(true);
              }}
              class="edit-btn"
            >
              ✏️
            </button>
          </div>
        </Show>
      </div>

      {/* <div class="quick-amounts">
        {quickAmounts.map(amount => (
          <button
            class={`quick-btn ${props.bankroll === amount ? 'active' : ''}`}
            onClick={() => props.onBankrollChange(amount)}
          >
            {amount / 1000}K
          </button>
        ))}
      </div> */}

      <style>{`
        .bankroll-section {
          margin-bottom: 25px;
        }
        
        .bankroll-display {
          text-align: center;
          margin-bottom: 15px;
        }
        
        .bankroll-value {
          font-size: 20px;
          color: var(--tg-theme-link-color, #2481cc);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }
        
        .edit-btn {
          background: none;
          border: none;
          font-size: 18px;
          cursor: pointer;
          padding: 5px;
        }
        
        .bankroll-edit {
          display: flex;
          gap: 10px;
          justify-content: center;
          align-items: center;
        }
        
        .bankroll-input {
          padding: 10px;
          border: 2px solid var(--tg-theme-link-color, #2481cc);
          border-radius: 8px;
          font-size: 18px;
          width: 200px;
          text-align: center;
        }
        
        .edit-buttons {
          display: flex;
          gap: 5px;
        }
        
        .save-btn, .cancel-btn {
          padding: 10px 15px;
          border: none;
          border-radius: 8px;
          font-size: 18px;
          cursor: pointer;
        }
        
        .save-btn {
          background: #4caf50;
          color: white;
        }
        
        .cancel-btn {
          background: #f44336;
          color: white;
        }
        
        .quick-amounts {
          display: flex;
          gap: 10px;
          justify-content: center;
        }
        
        .quick-btn {
          flex: 1;
          padding: 10px;
          border: 1px solid var(--tg-theme-hint-color, #cccccc);
          border-radius: 8px;
          background: var(--tg-theme-secondary-bg-color, #f8f8f8);
          color: var(--tg-theme-text-color, #000000);
          cursor: pointer;
          transition: all 0.2s;
        }
        
        .quick-btn.active {
          background: var(--tg-theme-link-color, #2481cc);
          color: white;
          border-color: var(--tg-theme-link-color, #2481cc);
        }
      `}</style>
    </div>
  );
}
