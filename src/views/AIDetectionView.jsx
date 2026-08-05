import React, { useState, useEffect } from 'react';
import { aiModelMetrics as fallbackMetrics, xaiDiagnosticsData as fallbackDiagnostics } from '../data/mockData';
import aiDetectionService from '../services/aiDetectionService';
import Loader from '../components/common/Loader';
import { 
  Cpu, 
  BrainCircuit, 
  CheckCircle2, 
  Activity, 
  Layers, 
  Zap, 
  Network, 
  Grid,
  GitBranch,
  Target,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function AIDetectionView() {
  const [metrics, setMetrics] = useState(fallbackMetrics);
  const [matrix, setMatrix] = useState(fallbackMetrics.confusionMatrix);
  const [rocData, setRocData] = useState([
    { fpr: 0.0, tpr: 0.0 },
    { fpr: 0.02, tpr: 0.85 },
    { fpr: 0.05, tpr: 0.94 },
    { fpr: 0.1, tpr: 0.97 },
    { fpr: 0.2, tpr: 0.99 },
    { fpr: 1.0, tpr: 1.0 },
  ]);
  const [shapValues, setShapValues] = useState(fallbackDiagnostics.shapValues);
  const [graphsageConfig, setGraphsageConfig] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAIDiagnostics = async () => {
    setLoading(true);
    setError(null);
    try {
      const [metricsRes, matrixRes, rocRes, shapRes, graphsageRes] = await Promise.allSettled([
        aiDetectionService.getMetrics(),
        aiDetectionService.getConfusionMatrix(),
        aiDetectionService.getROCCurve(),
        aiDetectionService.getSHAPValues(),
        aiDetectionService.getGraphSAGEConfig()
      ]);

      if (metricsRes.status === 'fulfilled' && metricsRes.value?.data) {
        setMetrics(metricsRes.value.data);
      }
      if (matrixRes.status === 'fulfilled' && matrixRes.value?.data) {
        setMatrix(matrixRes.value.data);
      }
      if (rocRes.status === 'fulfilled' && rocRes.value?.data) {
        setRocData(rocRes.value.data);
      }
      if (shapRes.status === 'fulfilled' && shapRes.value?.data) {
        setShapValues(shapRes.value.data);
      }
      if (graphsageRes.status === 'fulfilled' && graphsageRes.value?.data) {
        setGraphsageConfig(graphsageRes.value.data);
      }
    } catch (err) {
      console.warn('AI Detection API error:', err.message);
      setError('Unable to stream live GraphSAGE model diagnostics. Displaying cached GNN parameters.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAIDiagnostics();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center p-12">
        <Loader text="Evaluating GraphSAGE Neural Layers & Aggregating SHAP Explanations..." />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Error Alert with Retry */}
      {error && (
        <div className="p-3.5 rounded-xl bg-amber-950/60 border border-amber-800 text-amber-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchAIDiagnostics}
            className="px-3 py-1 rounded-lg bg-amber-900 hover:bg-amber-800 text-white font-mono text-[11px] flex items-center gap-1 transition"
          >
            <RefreshCw className="w-3 h-3" /> Retry Diagnostics
          </button>
        </div>
      )}

      {/* Header */}
      <div className="glass-panel p-6">
        <h1 className="text-xl font-bold text-white font-['Space_Grotesk'] mb-2 flex items-center gap-2">
          <Cpu className="w-5 h-5 text-cyan-400" />
          GraphSAGE Neural Network & Explainable AI (XAI) Diagnostics
        </h1>
        <p className="text-xs text-slate-400">
          Supervised Graph Neural Network (GNN) model evaluation, SHAP value feature attributions, decision tree paths, and topological node embeddings.
        </p>
      </div>

      {/* 4 Performance Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-panel p-5 border-blue-900/40">
          <span className="text-xs text-slate-400 font-medium">Precision Accuracy</span>
          <div className="text-2xl font-bold text-blue-400 font-['Space_Grotesk'] mt-1">{metrics.precision}</div>
          <span className="text-[10px] text-emerald-400 font-mono mt-1 block">Low False Positive Rate</span>
        </div>
        <div className="glass-panel p-5 border-cyan-900/40">
          <span className="text-xs text-slate-400 font-medium">Recall (Sensitivity)</span>
          <div className="text-2xl font-bold text-cyan-400 font-['Space_Grotesk'] mt-1">{metrics.recall}</div>
          <span className="text-[10px] text-emerald-400 font-mono mt-1 block">High Laundering Capture</span>
        </div>
        <div className="glass-panel p-5 border-purple-900/40">
          <span className="text-xs text-slate-400 font-medium">F1 Score Metric</span>
          <div className="text-2xl font-bold text-purple-400 font-['Space_Grotesk'] mt-1">{metrics.f1Score}</div>
          <span className="text-[10px] text-slate-400 font-mono mt-1 block">Harmonic Mean</span>
        </div>
        <div className="glass-panel p-5 border-emerald-900/40">
          <span className="text-xs text-slate-400 font-medium">ROC AUC Score</span>
          <div className="text-2xl font-bold text-emerald-400 font-['Space_Grotesk'] mt-1">{metrics.rocAuc}</div>
          <span className="text-[10px] text-emerald-400 font-mono mt-1 block">Near-Perfect Discriminator</span>
        </div>
      </div>

      {/* XAI Explainable AI Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* SHAP Values Attribution */}
        <div className="lg:col-span-6 glass-panel p-6 space-y-4">
          <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] flex items-center gap-2">
            <Target className="w-4 h-4 text-cyan-400" />
            SHAP (Shapley Additive exPlanations) Feature Attributions
          </h3>

          <div className="space-y-3">
            {shapValues?.map((item, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs font-mono">
                <div>
                  <span className="font-bold text-white block font-sans">{item.feature}</span>
                  <span className="text-[10px] text-slate-400">{item.impact}</span>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded ${
                  item.shap > 0 ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                }`}>
                  {item.shap > 0 ? `+${item.shap}` : item.shap}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Decision Tree Path Simulation */}
        <div className="lg:col-span-6 glass-panel p-6 space-y-4">
          <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-purple-400" />
            XAI Decision Tree Rule Traversal Path
          </h3>

          <div className="space-y-2 font-mono text-xs">
            {fallbackDiagnostics.decisionTreePath.map((rule, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-cyan-300">
                {rule}
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-800 text-xs text-cyan-200">
            <span className="font-bold block mb-1">GraphSAGE Embedding Distance:</span>
            Euclidean distance to known Lazarus Group cluster vector: <span className="font-mono text-cyan-400 font-bold">0.12 (High Proximity)</span>.
            {graphsageConfig && (
              <span className="block mt-1 text-[10px] font-mono text-slate-300">
                Sampling: {graphsageConfig.samplingConfig}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main Diagnostics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Confusion Matrix Grid */}
        <div className="lg:col-span-5 glass-panel p-6 space-y-4">
          <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] flex items-center gap-2">
            <Grid className="w-4 h-4 text-cyan-400" />
            Supervised Confusion Matrix (N = 21,334)
          </h3>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-900/80 text-center">
              <span className="text-[10px] text-emerald-300 font-mono uppercase">True Positive (Flagged Crime)</span>
              <div className="text-xl font-bold text-emerald-400 font-mono mt-1">
                {matrix?.truePositive}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-red-950/40 border border-red-900/80 text-center">
              <span className="text-[10px] text-red-300 font-mono uppercase">False Positive (Type I Error)</span>
              <div className="text-xl font-bold text-red-400 font-mono mt-1">
                {matrix?.falsePositive}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-900/80 text-center">
              <span className="text-[10px] text-amber-300 font-mono uppercase">False Negative (Type II Error)</span>
              <div className="text-xl font-bold text-amber-400 font-mono mt-1">
                {matrix?.falseNegative}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-blue-950/40 border border-blue-900/80 text-center">
              <span className="text-[10px] text-blue-300 font-mono uppercase">True Negative (Benign Wallet)</span>
              <div className="text-xl font-bold text-blue-400 font-mono mt-1">
                {matrix?.trueNegative}
              </div>
            </div>
          </div>
        </div>

        {/* Right: ROC Area Chart */}
        <div className="lg:col-span-7 glass-panel p-6">
          <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] mb-3 flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            Receiver Operating Characteristic (ROC Curve)
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rocData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
                <XAxis dataKey="fpr" stroke="#6B7280" fontSize={11} label={{ value: 'False Positive Rate', position: 'insideBottom', offset: -5, fill: '#6B7280' }} />
                <YAxis stroke="#6B7280" fontSize={11} label={{ value: 'True Positive Rate', angle: -90, position: 'insideLeft', fill: '#6B7280' }} />
                <Tooltip contentStyle={{ backgroundColor: '#090E17', borderColor: '#1F2937', fontSize: '12px' }} />
                <Area type="monotone" dataKey="tpr" stroke="#06B6D4" fill="#06B6D4" fillOpacity={0.2} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
