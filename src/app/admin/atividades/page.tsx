'use client';

import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, CheckCircle2, Clock, DollarSign, History, TrendingUp } from 'lucide-react';

interface ActivityEntry {
  id: string;
  type: string;
  user: string;
  description: string;
  time: string;
}

interface DashboardStatsResponse {
  activities: ActivityEntry[];
}

function formatActivityTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Data indisponível';

  return date.toLocaleString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: 'short',
  });
}

function getActivityIcon(type: string) {
  switch (type) {
    case 'payment':
      return { Icon: DollarSign, color: 'text-green-400' };
    case 'workout':
      return { Icon: CheckCircle2, color: 'text-primary' };
    case 'evaluation':
      return { Icon: TrendingUp, color: 'text-blue-400' };
    default:
      return { Icon: Activity, color: 'text-gray-400' };
  }
}

export default function ActivitiesPage() {
  const [activities, setActivities] = useState<ActivityEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadActivities = useCallback(async () => {
    setError(null);
    try {
      const response = await fetch('/api/admin/dashboard/stats');
      if (!response.ok) throw new Error('Não foi possível carregar as atividades.');

      const stats: DashboardStatsResponse = await response.json();
      setActivities(stats.activities);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível carregar as atividades.');
    }
  }, []);

  useEffect(() => {
    void loadActivities();
  }, [loadActivities]);

  if (error) {
    return (
      <div className="min-h-screen bg-black p-4 md:p-8">
        <div className="mx-auto flex min-h-[400px] max-w-4xl flex-col items-center justify-center text-center">
          <Activity className="h-10 w-10 text-red-400" />
          <h1 className="mt-4 text-2xl font-black text-white">Erro ao carregar atividades</h1>
          <p className="mt-2 text-gray-400">{error}</p>
          <button
            type="button"
            onClick={() => void loadActivities()}
            className="mt-6 rounded-full border border-white/10 px-6 py-2 text-xs font-bold uppercase tracking-widest text-white hover:bg-white/5"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  if (activities === null) {
    return (
      <div className="min-h-screen bg-black p-4 md:p-8">
        <p className="mx-auto max-w-4xl py-16 text-center text-gray-400">Carregando atividades...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-4xl"
      >
        <div className="mb-8 flex items-center gap-4">
          <History className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-black tracking-tighter text-white">Atividades Recentes</h1>
        </div>

        <div className="rounded-[2.5rem] border border-white/5 bg-white/5 p-8">
          {activities.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-12 text-gray-500">
              <History className="h-10 w-10" />
              <p className="text-xs font-bold uppercase tracking-widest">Sem registros</p>
            </div>
          ) : (
            <div className="space-y-6">
              {activities.map((activity, index) => {
                const { Icon, color } = getActivityIcon(activity.type);

                return (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-start gap-4 rounded-2xl p-4 transition-colors hover:bg-white/5"
                  >
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/5 ${color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-bold text-white">{activity.user}</h2>
                      <p className="text-sm text-gray-400">{activity.description}</p>
                    </div>
                    <div className="ml-auto flex h-12 shrink-0 flex-col items-end justify-center gap-1">
                      <Clock className="h-3 w-3 text-gray-500" />
                      <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
                        {formatActivityTime(activity.time)}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
