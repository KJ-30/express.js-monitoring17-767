import { Request, Response } from "express";
import { Router } from "express";

export const metricsRouter = Router();

interface MetricValue {
  value: number;
  labels: Record<string, string>;
  timestamp?: number;
}

interface HistogramBucket {
  le: string;
  count: number;
}

interface HistogramValue {
  buckets: HistogramBucket[];
  sum: number;
  count: number;
  labels: Record<string, string>;
}

class PrometheusRegistry {
  private counters: Map<string, MetricValue[]> = new Map();
  private gauges: Map<string, MetricValue[]> = new Map();
  private histograms: Map<string, HistogramValue[]> = new Map();

  incrementCounter(name: string, labels: Record<string, string> = {}, value: number = 1): void {
    if (!this.counters.has(name)) {
      this.counters.set(name, []);
    }
    const metrics = this.counters.get(name)!;
    const existing = metrics.find((m) => this.labelsMatch(m.labels, labels));
    if (existing) {
      existing.value += value;
    } else {
      metrics.push({ value, labels });
    }
  }

  setGauge(name: string, value: number, labels: Record<string, string> = {}): void {
    if (!this.gauges.has(name)) {
      this.gauges.set(name, []);
    }
    const metrics = this.gauges.get(name)!;
    const existing = metrics.find((m) => this.labelsMatch(m.labels, labels));
    if (existing) {
      existing.value = value;
    } else {
      metrics.push({ value, labels });
    }
  }

  observeHistogram(name: string, value: number, labels: Record<string, string> = {}): void {
    if (!this.histograms.has(name)) {
      this.histograms.set(name, []);
    }
    const metrics = this.histograms.get(name)!;
    let histogram = metrics.find((h) => this.labelsMatch(h.labels, labels));
    
    if (!histogram) {
      const defaultBuckets = [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10];
      histogram = {
        buckets: defaultBuckets.map((le) => ({ le: le.toString(), count: 0 })),
        sum: 0,
        count: 0,
        labels,
      };
      histogram.buckets.push({ le: "+Inf", count: 0 });
      metrics.push(histogram);
    }

    histogram.sum += value;
    histogram.count += 1;
    
    for (const bucket of histogram.buckets) {
      if (bucket.le === "+Inf" || value <= parseFloat(bucket.le)) {
        bucket.count += 1;
      }
    }
  }

  private labelsMatch(a: Record<string, string>, b: Record<string, string>): boolean {
    const keysA = Object.keys(a).sort();
    const keysB = Object.keys(b).sort();
    if (keysA.length !== keysB.length) return false;
    return keysA.every((key, i) => key === keysB[i] && a[key] === b[key]);
  }

  private formatLabels(labels: Record<string, string>): string {
    const keys = Object.keys(labels);
    if (keys.length === 0) return "";
    const pairs = keys.map((k) => `${k}="${labels[k]}"`);
    return `{${pairs.join(",")}}`;
  }

  export(): string {
    const lines: string[] = [];

    this.counters.forEach((metrics, name) => {
      lines.push(`# HELP ${name} Counter metric`);
      lines.push(`# TYPE ${name} counter`);
      metrics.forEach((m) => {
        lines.push(`${name}${this.formatLabels(m.labels)} ${m.value}`);
      });
    });

    this.gauges.forEach((metrics, name) => {
      lines.push(`# HELP ${name} Gauge metric`);
      lines.push(`# TYPE ${name} gauge`);
      metrics.forEach((m) => {
        lines.push(`${name}${this.formatLabels(m.labels)} ${m.value}`);
      });
    });

    this.histograms.forEach((metrics, name) => {
      lines.push(`# HELP ${name} Histogram metric`);
      lines.push(`# TYPE ${name} histogram`);
      metrics.forEach((h) => {
        h.buckets.forEach((bucket) => {
          const labelsWithLe = { ...h.labels, le: bucket.le };
          lines.push(`${name}_bucket${this.formatLabels(labelsWithLe)} ${bucket.count}`);
        });
        lines.push(`${name}_sum${this.formatLabels(h.labels)} ${h.sum}`);
        lines.push(`${name}_count${this.formatLabels(h.labels)} ${h.count}`);
      });
    });

    return lines.join("\n");
  }
}

export const registry = new PrometheusRegistry();

export const customMetrics = {
  ordersTotal: {
    inc: (labels: Record<string, string> = {}) => {
      registry.incrementCounter("app_orders_total", labels);
    },
  },
  responseTime: {
    observe: (value: number, labels: Record<string, string> = {}) => {
      registry.observeHistogram("app_response_time_seconds", value, labels);
    },
  },
  httpRequestsTotal: {
    inc: (labels: Record<string, string> = {}) => {
      registry.incrementCounter("http_requests_total", labels);
    },
  },
  httpRequestDuration: {
    observe: (value: number, labels: Record<string, string> = {}) => {
      registry.observeHistogram("http_request_duration_seconds", value, labels);
    },
  },
  activeConnections: {
    set: (value: number, labels: Record<string, string> = {}) => {
      registry.setGauge("app_active_connections", value, labels);
    },
  },
};

metricsRouter.get("/", (_req: Request, res: Response): void => {
  res.set("Content-Type", "text/plain; version=0.0.4; charset=utf-8");
  res.send(registry.export());
});

export default metricsRouter;
