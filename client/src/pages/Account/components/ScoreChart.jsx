import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Label,
} from 'recharts';

const ScoreChart = ({ data }) => {
  const formattedData = data.map((exam, index) => ({
    name: exam.title || `Bài ${index + 1}`,
    score: parseFloat(exam.userExamDto?.score?.toFixed(2)) || 0,
  }));

  return (
    <div className="aura-chart">
      <ResponsiveContainer>
        <LineChart data={formattedData}>
          <CartesianGrid stroke="var(--aura-border)" strokeDasharray="3 3" />

          <XAxis dataKey="name" tick={false} stroke="var(--aura-border)" />

          <YAxis
            domain={[0, 10]}
            stroke="var(--aura-border)"
            tick={{ fill: 'var(--aura-muted)', fontSize: 12 }}
          >
            <Label
              value="Điểm số"
              angle={-90}
              position="insideLeft"
              className="aura-chart-label"
              fill="var(--aura-muted)"
              offset={10}
            />
          </YAxis>

          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--aura-surface)',
              borderColor: 'var(--aura-border)',
              borderRadius: '12px',
              color: 'var(--aura-text)',
            }}
            labelStyle={{ color: 'var(--aura-text)', fontWeight: 700 }}
            itemStyle={{ color: 'var(--aura-primary)' }}
          />
          <Line
            type="monotone"
            dataKey="score"
            stroke="var(--aura-primary)"
            strokeWidth={2}
            activeDot={{ r: 8 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ScoreChart;
