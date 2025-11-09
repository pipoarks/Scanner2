import { useEffect, useRef } from "react";
import { createChart, ColorType, Time } from "lightweight-charts";
import { useQuery } from "@tanstack/react-query";
import { calculateIndicators, CandleData } from "@/lib/indicators";
import { Loader2 } from "lucide-react";

interface ChartPopupProps {
  symbol: string;
  resolution: string;
  onClose: () => void;
}

export function ChartPopup({ symbol, resolution, onClose }: ChartPopupProps) {
  const closeTimeoutRef = useRef<number | null>(null);
  
  const handleMouseLeave = () => {
    closeTimeoutRef.current = window.setTimeout(() => {
      onClose();
    }, 500);
  };
  
  const handleMouseEnter = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  };
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const rsiChartContainerRef = useRef<HTMLDivElement>(null);
  const volumeChartContainerRef = useRef<HTMLDivElement>(null);
  const adxChartContainerRef = useRef<HTMLDivElement>(null);

  const chartRef = useRef<any>(null);
  const rsiChartRef = useRef<any>(null);
  const volumeChartRef = useRef<any>(null);
  const adxChartRef = useRef<any>(null);

  const { data: candles, isLoading, isError } = useQuery<CandleData[]>({
    queryKey: [`/api/history/${encodeURIComponent(symbol)}`, resolution],
    queryFn: async () => {
      const response = await fetch(`/api/history/${encodeURIComponent(symbol)}?resolution=${resolution}`);
      if (!response.ok) {
        throw new Error('Failed to fetch historical data');
      }
      return response.json();
    },
  });

  useEffect(() => {
    if (!candles || candles.length === 0) return;

    // Parse time and prepare chart data
    const chartData = candles.map((candle) => {
      const timestamp = new Date(candle.time).getTime() / 1000;
      return {
        time: timestamp as Time,
        open: candle.open,
        high: candle.high,
        low: candle.low,
        close: candle.close,
      };
    });

    const volumeData = candles.map((candle) => {
      const timestamp = new Date(candle.time).getTime() / 1000;
      return {
        time: timestamp as Time,
        value: candle.volume,
      };
    });

    // Calculate indicators
    const indicators = calculateIndicators(candles, 14);

    // Prepare indicator data
    const rsiData = candles
      .map((candle, i) => ({
        time: (new Date(candle.time).getTime() / 1000) as Time,
        value: indicators.rsi[i],
      }))
      .filter((d) => d.value !== undefined);

    const rsiSMAData = candles
      .map((candle, i) => ({
        time: (new Date(candle.time).getTime() / 1000) as Time,
        value: indicators.rsiSMA[i],
      }))
      .filter((d) => d.value !== undefined);

    const volumeSMAData = candles
      .map((candle, i) => ({
        time: (new Date(candle.time).getTime() / 1000) as Time,
        value: indicators.volumeSMA[i],
      }))
      .filter((d) => d.value !== undefined);

    const diPlusData = candles
      .map((candle, i) => ({
        time: (new Date(candle.time).getTime() / 1000) as Time,
        value: indicators.diPlus[i],
      }))
      .filter((d) => d.value !== undefined);

    const diMinusData = candles
      .map((candle, i) => ({
        time: (new Date(candle.time).getTime() / 1000) as Time,
        value: indicators.diMinus[i],
      }))
      .filter((d) => d.value !== undefined);

    const adxData = candles
      .map((candle, i) => ({
        time: (new Date(candle.time).getTime() / 1000) as Time,
        value: indicators.adx[i],
      }))
      .filter((d) => d.value !== undefined);

    // Create main candlestick chart
    if (chartContainerRef.current) {
      chartRef.current = createChart(chartContainerRef.current, {
        width: chartContainerRef.current.clientWidth,
        height: 300,
        layout: {
          background: { type: ColorType.Solid, color: "transparent" },
          textColor: "#d1d5db",
        },
        grid: {
          vertLines: { color: "#374151" },
          horzLines: { color: "#374151" },
        },
        timeScale: {
          borderColor: "#4b5563",
        },
      });

      const candleSeries = chartRef.current.addSeries('Candlestick', {
        upColor: "#10b981",
        downColor: "#ef4444",
        borderUpColor: "#10b981",
        borderDownColor: "#ef4444",
        wickUpColor: "#10b981",
        wickDownColor: "#ef4444",
      });

      candleSeries.setData(chartData);
    }

    // Create RSI chart
    if (rsiChartContainerRef.current) {
      rsiChartRef.current = createChart(rsiChartContainerRef.current, {
        width: rsiChartContainerRef.current.clientWidth,
        height: 150,
        layout: {
          background: { type: ColorType.Solid, color: "transparent" },
          textColor: "#d1d5db",
        },
        grid: {
          vertLines: { color: "#374151" },
          horzLines: { color: "#374151" },
        },
        timeScale: {
          borderColor: "#4b5563",
        },
      });

      const rsiSeries = rsiChartRef.current.addSeries('Line', {
        color: "#3b82f6",
        lineWidth: 2,
        title: "RSI(14)",
      });
      rsiSeries.setData(rsiData as any);

      const rsiSmaSeries = rsiChartRef.current.addSeries('Line', {
        color: "#f59e0b",
        lineWidth: 2,
        title: "SMA(RSI,14)",
      });
      rsiSmaSeries.setData(rsiSMAData as any);

      // Add reference lines at 30 and 70
      const refLine30 = rsiChartRef.current.addSeries('Line', {
        color: "#6b7280",
        lineWidth: 1,
        lineStyle: 2,
      });
      refLine30.setData(rsiData.map(d => ({ time: d.time, value: 30 })) as any);

      const refLine70 = rsiChartRef.current.addSeries('Line', {
        color: "#6b7280",
        lineWidth: 1,
        lineStyle: 2,
      });
      refLine70.setData(rsiData.map(d => ({ time: d.time, value: 70 })) as any);
    }

    // Create Volume chart
    if (volumeChartContainerRef.current) {
      volumeChartRef.current = createChart(volumeChartContainerRef.current, {
        width: volumeChartContainerRef.current.clientWidth,
        height: 150,
        layout: {
          background: { type: ColorType.Solid, color: "transparent" },
          textColor: "#d1d5db",
        },
        grid: {
          vertLines: { color: "#374151" },
          horzLines: { color: "#374151" },
        },
        timeScale: {
          borderColor: "#4b5563",
        },
      });

      const volumeSeries = volumeChartRef.current.addSeries('Histogram', {
        color: "#8b5cf6",
        title: "Volume",
      });
      volumeSeries.setData(volumeData as any);

      const volumeSmaSeries = volumeChartRef.current.addSeries('Line', {
        color: "#ec4899",
        lineWidth: 2,
        title: "SMA(Volume,14)",
      });
      volumeSmaSeries.setData(volumeSMAData as any);
    }

    // Create ADX chart
    if (adxChartContainerRef.current) {
      adxChartRef.current = createChart(adxChartContainerRef.current, {
        width: adxChartContainerRef.current.clientWidth,
        height: 150,
        layout: {
          background: { type: ColorType.Solid, color: "transparent" },
          textColor: "#d1d5db",
        },
        grid: {
          vertLines: { color: "#374151" },
          horzLines: { color: "#374151" },
        },
        timeScale: {
          borderColor: "#4b5563",
        },
      });

      const diPlusSeries = adxChartRef.current.addSeries('Line', {
        color: "#10b981",
        lineWidth: 2,
        title: "DI+",
      });
      diPlusSeries.setData(diPlusData as any);

      const diMinusSeries = adxChartRef.current.addSeries('Line', {
        color: "#ef4444",
        lineWidth: 2,
        title: "DI-",
      });
      diMinusSeries.setData(diMinusData as any);

      const adxSeries = adxChartRef.current.addSeries('Line', {
        color: "#3b82f6",
        lineWidth: 2,
        title: "ADX(14)",
      });
      adxSeries.setData(adxData as any);

      // Add reference line at 25
      const refLine25 = adxChartRef.current.addSeries('Line', {
        color: "#6b7280",
        lineWidth: 1,
        lineStyle: 2,
      });
      refLine25.setData(adxData.map(d => ({ time: d.time, value: 25 })) as any);
    }

    // Sync time scales
    if (chartRef.current && rsiChartRef.current && volumeChartRef.current && adxChartRef.current) {
      const charts = [chartRef.current, rsiChartRef.current, volumeChartRef.current, adxChartRef.current];
      
      charts.forEach((chart, index) => {
        chart.timeScale().subscribeVisibleLogicalRangeChange((logicalRange: any) => {
          charts.forEach((otherChart, otherIndex) => {
            if (index !== otherIndex) {
              otherChart.timeScale().setVisibleLogicalRange(logicalRange!);
            }
          });
        });
      });
    }

    return () => {
      if (chartRef.current) chartRef.current.remove();
      if (rsiChartRef.current) rsiChartRef.current.remove();
      if (volumeChartRef.current) volumeChartRef.current.remove();
      if (adxChartRef.current) adxChartRef.current.remove();
    };
  }, [candles]);

  if (isLoading) {
    return (
      <div className="absolute z-50 bg-background/95 backdrop-blur-sm border rounded-lg shadow-2xl p-8 w-[800px]">
        <div className="flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-3 text-sm text-muted-foreground">Loading chart data...</span>
        </div>
      </div>
    );
  }

  if (isError || !candles || candles.length === 0) {
    return (
      <div className="absolute z-50 bg-background/95 backdrop-blur-sm border rounded-lg shadow-2xl p-8 w-[800px]">
        <p className="text-sm text-destructive">Failed to load chart data</p>
      </div>
    );
  }

  return (
    <div 
      className="absolute z-50 bg-background/95 backdrop-blur-sm border rounded-lg shadow-2xl p-4 w-[800px] space-y-4"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-semibold text-lg">{symbol}</h3>
        <span className="text-xs text-muted-foreground">{candles.length} candles</span>
      </div>

      <div>
        <div className="text-xs font-medium text-muted-foreground mb-1">Candlesticks</div>
        <div ref={chartContainerRef} className="rounded border" />
      </div>

      <div>
        <div className="text-xs font-medium text-muted-foreground mb-1">
          RSI(14) with SMA(RSI,14)
        </div>
        <div ref={rsiChartContainerRef} className="rounded border" />
      </div>

      <div>
        <div className="text-xs font-medium text-muted-foreground mb-1">
          Volume with SMA(Volume,14)
        </div>
        <div ref={volumeChartContainerRef} className="rounded border" />
      </div>

      <div>
        <div className="text-xs font-medium text-muted-foreground mb-1">
          DI+, DI-, ADX(14) - Reference: ADX &gt; 25
        </div>
        <div ref={adxChartContainerRef} className="rounded border" />
      </div>
    </div>
  );
}
