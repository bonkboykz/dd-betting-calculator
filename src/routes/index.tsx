import { createSignal, createMemo, Show, onMount } from "solid-js";
import { calculateBet, formatCurrency, formatNumber } from "~/lib/calculator";
import BankrollInput from "~/components/BankrollInput";
import Modal from "~/components/Modal";
import styles from "./index.module.css";

const PRESET_ODDS = [1.4, 1.5, 1.75, 1.9, 2.0, 2.5, 2.7, 3.0];

export default function Home() {
  const [bankroll, setBankroll] = createSignal(100000);
  const [odds, setOdds] = createSignal<number | null>(null);
  const [winProbability, setWinProbability] = createSignal<number | null>(null);
  const [confidence, setConfidence] = createSignal<"low" | "medium" | "high">(
    "medium"
  );
  const [showResults, setShowResults] = createSignal(false);
  const [showKellyModal, setShowKellyModal] = createSignal(false);
  const [showCalculationModal, setShowCalculationModal] = createSignal(false);

  // Telegram WebApp
  let tg: any;
  onMount(() => {
    if (typeof window !== "undefined" && (window as any).Telegram) {
      tg = (window as any).Telegram.WebApp;
      tg.expand();
      tg.MainButton.hide();
    }
  });

  const calculation = createMemo(() => {
    const o = odds();
    const wp = winProbability();
    if (!o || !wp || o < 1.01 || wp <= 0 || wp >= 100) return null;

    return calculateBet(bankroll(), o, wp / 100, confidence());
  });

  const calculate = () => {
    if (calculation()) {
      setShowResults(true);

      // Update Telegram button
      if (tg && calculation()!.recommendedBet > 0) {
        tg.MainButton.setText(
          `Place Bet: ${formatCurrency(calculation()!.recommendedBet)}`
        ).show();
        tg.MainButton.onClick(() => {
          const betData = {
            amount: calculation()!.recommendedBet,
            odds: odds(),
            probability: winProbability(),
            confidence: confidence(),
            bankroll: bankroll(),
          };
          tg.sendData(JSON.stringify(betData));
        });
      }

      // Haptic feedback
      if (tg?.HapticFeedback) {
        tg.HapticFeedback.impactOccurred("light");
      }
    }
  };

  return (
    <div class={styles.container}>
      <header class={styles.header}>
        <h1>🎯 Bet Calculator</h1>
        <button
          class={styles.infoBtn}
          onClick={() => setShowKellyModal(true)}
          title="What is Kelly Criterion?"
        >
          ?
        </button>
      </header>

      <BankrollInput bankroll={bankroll()} onBankrollChange={setBankroll} />

      <div class={styles.inputGroup}>
        <label>Decimal Odds</label>
        <div class={styles.oddsGrid}>
          {PRESET_ODDS.map((oddValue) => (
            <button
              class={`${styles.oddsBtn} ${
                odds() === oddValue ? styles.active : ""
              }`}
              onClick={() => setOdds(oddValue)}
            >
              {oddValue.toFixed(2)}
            </button>
          ))}
        </div>
        <input
          type="number"
          placeholder="Or enter custom odds"
          step="0.01"
          min="1.01"
          value={odds() || ""}
          onInput={(e) => setOdds(parseFloat(e.currentTarget.value) || null)}
          class={styles.inputField}
        />
      </div>

      <div class={styles.inputGroup}>
        <label>Your Estimated Win Probability (%)</label>
        <input
          type="number"
          placeholder="e.g., 55"
          step="1"
          min="1"
          max="99"
          value={winProbability() || ""}
          onInput={(e) =>
            setWinProbability(parseFloat(e.currentTarget.value) || null)
          }
          class={styles.inputField}
        />

        <div class={styles.confidenceSelector}>
          <button
            onClick={() => setWinProbability(90)}
            class={`${styles.confidenceBtn} ${
              winProbability() === 90 ? styles.active : ""
            }`}
          >
            High Win
          </button>
          <button
            onClick={() => setWinProbability(70)}
            class={`${styles.confidenceBtn} ${
              winProbability() === 70 ? styles.active : ""
            }`}
          >
            Middle Win
          </button>
          <button
            onClick={() => setWinProbability(55)}
            class={`${styles.confidenceBtn} ${
              winProbability() === 55 ? styles.active : ""
            }`}
          >
            Low Win
          </button>
        </div>

        <label>Confidence Level in Your Estimate</label>

        <div class={styles.confidenceSelector}>
          <button
            class={`${styles.confidenceBtn} ${
              confidence() === "high" ? styles.active : ""
            }`}
            onClick={() => setConfidence("high")}
          >
            High
          </button>

          <button
            class={`${styles.confidenceBtn} ${
              confidence() === "medium" ? styles.active : ""
            }`}
            onClick={() => setConfidence("medium")}
          >
            Medium
          </button>

          <button
            class={`${styles.confidenceBtn} ${
              confidence() === "low" ? styles.active : ""
            }`}
            onClick={() => setConfidence("low")}
          >
            Low
          </button>
        </div>
      </div>

      <button
        class={styles.calculateBtn}
        onClick={calculate}
        disabled={!odds() || !winProbability()}
      >
        Calculate Optimal Bet
      </button>

      <Show when={showResults() && calculation()}>
        {(calc) => (
          <div class={styles.results}>
            <div class={styles.resultsHeader}>
              <h2 class={styles.resultsTitle}>Recommended Bet</h2>
              <button
                class={styles.calculationInfoBtn}
                onClick={() => setShowCalculationModal(true)}
                title="How is this calculated?"
              >
                ℹ️
              </button>
            </div>

            <div class={styles.recommendedBet}>
              <div class={styles.amount}>
                {formatCurrency(calc().recommendedBet)}
              </div>
              <div class={styles.percentage}>
                {(calc().recommendedPercentage * 100).toFixed(1)}% of bankroll
              </div>
            </div>

            <Show when={calc().hasValue}>
              <div class={styles.potentialReturn}>
                <div class={styles.label}>Potential Return</div>
                <div class={styles.value}>
                  +{formatCurrency(calc().potentialReturn)}
                </div>
              </div>
            </Show>

            <div class={styles.details}>
              <div class={styles.detailRow}>
                <span class={styles.detailLabel}>Implied Probability</span>
                <span class={styles.detailValue}>
                  {(calc().impliedProbability * 100).toFixed(1)}%
                </span>
              </div>

              <div class={styles.detailRow}>
                <span class={styles.detailLabel}>Your Edge</span>
                <span class={styles.detailValue}>
                  <span
                    class={calc().edge >= 0 ? styles.positive : styles.negative}
                  >
                    {calc().edge >= 0 ? "+" : ""}
                    {(calc().edge * 100).toFixed(1)}%
                  </span>
                  <span
                    class={`${styles.edgeBadge} ${
                      calc().hasValue ? styles.value : styles.noValue
                    }`}
                  >
                    {calc().hasValue
                      ? calc().edge > 0.03
                        ? "STRONG VALUE"
                        : "VALUE BET"
                      : "NO VALUE"}
                  </span>
                </span>
              </div>

              <div class={styles.detailRow}>
                <span class={styles.detailLabel}>Kelly (Full)</span>
                <span class={styles.detailValue}>
                  {formatCurrency(calc().kellyFull)}
                </span>
              </div>

              <div class={styles.detailRow}>
                <span class={styles.detailLabel}>Conservative (1%)</span>
                <span class={styles.detailValue}>
                  {formatCurrency(calc().conservativeBet)}
                </span>
              </div>

              <div class={styles.detailRow}>
                <span class={styles.detailLabel}>Standard (2%)</span>
                <span class={styles.detailValue}>
                  {formatCurrency(calc().standardBet)}
                </span>
              </div>

              <div class={styles.detailRow}>
                <span class={styles.detailLabel}>Aggressive (3-5%)</span>
                <span class={styles.detailValue}>
                  {formatCurrency(calc().aggressiveBet)}
                </span>
              </div>
            </div>

            <Show when={calc().recommendedPercentage > 0.05}>
              <div class={styles.warning}>
                ⚠️ Warning: This bet exceeds 5% of your bankroll. Consider
                reducing stake.
              </div>
            </Show>
          </div>
        )}
      </Show>

      <Modal
        isOpen={showKellyModal()}
        onClose={() => setShowKellyModal(false)}
        title="What is the Kelly Criterion?"
      >
        <div>
          <p>
            The Kelly Criterion is a mathematical formula used to determine the
            optimal size of a series of bets. It was developed by John L. Kelly
            Jr., a scientist at Bell Labs, in 1956 while working on information
            theory problems.
          </p>

          <h3>The Story Behind Kelly</h3>
          <p>
            Originally designed for telecommunications, the Kelly formula was
            quickly adopted by gamblers and investors. Edward Thorp, a
            mathematics professor, famously used it to beat casinos at blackjack
            and later applied it to the stock market. Warren Buffett and Bill
            Gross are among the legendary investors who've used Kelly
            principles.
          </p>

          <h3>How It Works</h3>
          <p>
            The formula calculates the ideal percentage of your bankroll to bet
            based on:
          </p>
          <ul>
            <li>
              <strong>Your Edge:</strong> The difference between your estimated
              win probability and the bookmaker's implied probability
            </li>
            <li>
              <strong>The Odds:</strong> The potential payout for a winning bet
            </li>
            <li>
              <strong>Your Bankroll:</strong> Your total available betting funds
            </li>
          </ul>

          <h3>The Formula</h3>
          <p>
            <code>Kelly % = (p × (odds - 1) - (1 - p)) / (odds - 1)</code>
          </p>
          <p>Where:</p>
          <ul>
            <li>
              <code>p</code> = your estimated probability of winning
            </li>
            <li>
              <code>odds</code> = decimal odds offered
            </li>
          </ul>

          <h3>Real Example</h3>
          <p>Let's say you have ₸100,000 bankroll and find a bet with:</p>
          <ul>
            <li>Odds: 2.0 (even money)</li>
            <li>Your estimated win probability: 55%</li>
            <li>Bookmaker's implied probability: 50%</li>
            <li>Your edge: 5%</li>
          </ul>
          <p>
            Full Kelly would suggest betting 10% (₸10,000), but we recommend 25%
            of that (₸2,500) for safety.
          </p>

          <h3>Why Use It?</h3>
          <ul>
            <li>
              <strong>Mathematically Optimal:</strong> Proven to maximize
              long-term growth rate
            </li>
            <li>
              <strong>Risk Management:</strong> Never suggests betting your
              entire bankroll
            </li>
            <li>
              <strong>Compound Growth:</strong> Like compound interest for your
              betting bankroll
            </li>
            <li>
              <strong>Discipline:</strong> Removes emotion from bet sizing
              decisions
            </li>
          </ul>

          <h3>Important Warnings</h3>
          <ul>
            <li>⚠️ Kelly assumes your probability estimates are accurate</li>
            <li>⚠️ Full Kelly can lead to 50%+ drawdowns</li>
            <li>⚠️ Only works with positive expected value (+EV) bets</li>
            <li>⚠️ Requires a large number of bets to realize benefits</li>
          </ul>

          <h3>Our Conservative Approach</h3>
          <p>
            This calculator uses <strong>fractional Kelly</strong> (15-30% of
            full Kelly) because:
          </p>
          <ul>
            <li>Nobody can perfectly estimate probabilities</li>
            <li>Reduces volatility by 50% while keeping 75% of the growth</li>
            <li>Protects against overconfidence bias</li>
            <li>More psychologically sustainable</li>
          </ul>

          <h3>Who Should Use Kelly?</h3>
          <ul>
            <li>✅ Long-term bettors with 100+ bets per year</li>
            <li>✅ Those who can accurately assess probabilities</li>
            <li>✅ Bettors with separate bankroll for betting</li>
            <li>❌ Casual bettors making few bets</li>
            <li>❌ Those betting with money they can't afford to lose</li>
          </ul>
        </div>
      </Modal>

      <Modal
        isOpen={showCalculationModal()}
        onClose={() => setShowCalculationModal(false)}
        title="How We Calculate Your Bet"
      >
        <div>
          <h3>Step 1: Calculate Your Edge</h3>
          <p>
            We determine if you have a positive expected value (EV) by comparing
            your estimated win probability with the bookmaker's implied
            probability.
          </p>
          <p>
            <code>Edge = Your Probability - Implied Probability</code>
          </p>

          <h3>Step 2: Apply Kelly Formula</h3>
          <p>
            If you have a positive edge, we calculate the optimal bet size using
            the Kelly Criterion:
          </p>
          <p>
            <code>Kelly % = Edge / (Odds - 1)</code>
          </p>

          <h3>Step 3: Adjust for Confidence</h3>
          <p>We adjust the bet based on your confidence level:</p>
          <ul>
            <li>
              <strong>High Confidence:</strong> 30% of Kelly
            </li>
            <li>
              <strong>Medium Confidence:</strong> 25% of Kelly
            </li>
            <li>
              <strong>Low Confidence:</strong> 15% of Kelly
            </li>
          </ul>

          <h3>Step 4: Apply Safety Limits</h3>
          <ul>
            <li>Maximum bet: 5% of bankroll</li>
            <li>Minimum bet: 0.5% of bankroll (if edge exists)</li>
            <li>No bet recommended if edge is negative</li>
          </ul>

          <h3>Alternative Strategies Shown</h3>
          <ul>
            <li>
              <strong>Conservative (1%):</strong> Always bet 1% of bankroll
            </li>
            <li>
              <strong>Standard (2%):</strong> Always bet 2% of bankroll
            </li>
            <li>
              <strong>Aggressive (3-5%):</strong> Bet 3-5% based on edge size
            </li>
            <li>
              <strong>Full Kelly:</strong> The theoretical optimal (shown for
              reference)
            </li>
          </ul>

          <h3>Why Fractional Kelly?</h3>
          <p>Professional bettors rarely use full Kelly because:</p>
          <ul>
            <li>Win probability estimates are never perfect</li>
            <li>Full Kelly can lead to large bankroll swings</li>
            <li>
              Fractional Kelly (25-30%) provides 75% of the growth with 50% less
              volatility
            </li>
          </ul>
        </div>
      </Modal>
    </div>
  );
}
