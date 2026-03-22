import { WebSocketServer } from 'ws';
import { SwapExecutor } from './executor';

export class Agent {
  private wss: WebSocketServer;
  private executor: SwapExecutor;
  private activePolicy: any = null;

  constructor(wss: WebSocketServer) {
    this.wss = wss;
    this.executor = new SwapExecutor();
  }

  public setPolicy(policy: any) {
    this.activePolicy = policy;
    console.log("[Agent] x402 Policy injected:", policy);
  }

  public async start() {
    console.log("[Agent] Started background x402 worker loops.");

    setInterval(() => {
      this.evaluatePolicy();
    }, 30000);
  }

  private async evaluatePolicy() {
    if (!this.activePolicy) return;

    console.log(`[Agent] Evaluating x402 constraints for agent ID: ${this.activePolicy.parsed?.allowedERC8004Agents?.[0]}`);
    try {
      console.log("[Agent] Executing x402 limit check...");
      const txId = await this.executor.executeX402Payment(
          "0x...", "1000", "0x...", this.activePolicy.policyId
      );
      console.log(`[Agent] Secure execution completed. TxID: ${txId}`);
      this.broadcastExecution(txId, 0, "x402 Payment Executed");
      this.activePolicy = null; 
    } catch (err: any) {
      console.error("[Agent] Execution blocked:", err.message);
      this.broadcastExecution("BLOCKED", 0, `Blocked: ${err.message}`);
    }
  }

  private broadcastExecution(txId: string, sigma: number, reason: string) {
    const msg = JSON.stringify({ type: 'EXECUTION_LOG', txId, sigma, timestamp: Date.now(), reason });
    this.wss.clients.forEach(ws => {
      if (ws.readyState === 1) ws.send(msg);
    });
  }
}
