import type { ApexOptions } from 'apexcharts';
import ReactApexChart from 'react-apexcharts';

const options: ApexOptions = {
  chart: {
    id: 'revenue-overview',
    toolbar: { show: false },
    zoom: { enabled: false },
    fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
  },
  colors: ['#2f6f4e', '#6f4e7c'],
  dataLabels: { enabled: false },
  grid: {
    borderColor: '#dfded7',
    strokeDashArray: 4,
  },
  legend: {
    position: 'top',
    horizontalAlign: 'left',
    labels: { colors: '#52525b' },
  },
  stroke: {
    curve: 'smooth',
    width: 3,
  },
  xaxis: {
    categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    axisBorder: { show: false },
    axisTicks: { show: false },
    labels: { style: { colors: '#71717a' } },
  },
  yaxis: {
    labels: {
      style: { colors: '#71717a' },
      formatter: (value) => `$${Math.round(value / 1000)}k`,
    },
  },
  tooltip: {
    y: {
      formatter: (value) => `$${value.toLocaleString()}`,
    },
  },
};

const series = [
  {
    name: 'Deposits',
    data: [42000, 52000, 48000, 61000, 73000, 84200],
  },
  {
    name: 'Withdrawals',
    data: [28000, 36000, 34000, 42000, 51000, 58300],
  },
];

export default function RevenueChart() {
  return <ReactApexChart options={options} series={series} type="area" height={300} />;
}
