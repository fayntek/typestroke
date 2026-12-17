"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StatusBarTimer = void 0;
const vscode = require("vscode");
class StatusBarTimer {
    constructor() {
        this.secondsRemaining = 0;
        this.onDidChangeConfiguration = (config) => {
            var _a;
            if (((_a = this.config) === null || _a === void 0 ? void 0 : _a.enableComboTimer) === config.enableComboTimer) {
                return;
            }
            this.config = config;
            if (!this.config.enableComboTimer) {
                this.stopTimer();
            }
        };
        this.startTimer = (timeLimit) => {
            var _a;
            if (!((_a = this.config) === null || _a === void 0 ? void 0 : _a.enableComboTimer)) {
                return;
            }
            if (timeLimit === 0) {
                return;
            }
            this.stopTimer();
            this.active = true;
            this.secondsRemaining = timeLimit;
            vscode.window.withProgress({
                location: vscode.ProgressLocation.Window,
            }, p => {
                return new Promise((resolve, reject) => {
                    this.progressDisposer = reject;
                    p.report({ message: this.getProgressMessage() });
                    this.timerHandle = setInterval(() => {
                        this.secondsRemaining--;
                        p.report({ message: this.getProgressMessage() });
                        if (this.secondsRemaining <= 0) {
                            this.stopTimer();
                        }
                    }, 1000);
                });
            });
        };
        this.extendTimer = (timeLimit) => {
            this.secondsRemaining = timeLimit;
        };
        this.stopTimer = () => {
            this.active = null;
            clearInterval(this.timerHandle);
            this.timerHandle = null;
            if (this.progressDisposer) {
                this.progressDisposer();
                this.progressDisposer = null;
            }
        };
        this.getProgressMessage = () => {
            const secondsString = Math.floor(this.secondsRemaining);
            return `Combo Timer: ${secondsString} seconds`;
        };
    }
    dispose() {
        this.stopTimer();
    }
    onTypestrokeStart(combo) {
    }
    onTypestrokeStop(combo) {
    }
    onComboStop(finalCombo) {
        this.stopTimer();
    }
    onDidChangeTextDocument(data, event) {
        var _a;
        if (!((_a = this.config) === null || _a === void 0 ? void 0 : _a.enableComboTimer)) {
            return;
        }
        if (!this.active) {
            this.startTimer(data.comboTimeout);
        }
        else {
            this.extendTimer(data.comboTimeout);
        }
    }
}
exports.StatusBarTimer = StatusBarTimer;
