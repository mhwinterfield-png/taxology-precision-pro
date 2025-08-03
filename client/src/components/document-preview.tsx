import { useState, useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eye, Download, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import Chart from "chart.js/auto";

interface DocumentPreviewProps {
  document: any;
}

export function DocumentPreview({ document }: DocumentPreviewProps) {
  const { toast } = useToast();
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstanceRef = useRef<Chart | null>(null);

  const downloadPdfMutation = useMutation({
    mutationFn: async (documentId: string) => {
      const response = await fetch(`/api/generate-pdf/${documentId}`, {
        method: "POST",
      });
      
      if (!response.ok) {
        throw new Error("Failed to generate PDF");
      }
      
      return response.blob();
    },
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${document?.title || "Tax Planning Document"}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "PDF Downloaded",
        description: "Your tax planning document has been downloaded successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Download Failed",
        description: "Failed to download PDF. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (chartRef.current && document) {
      // Destroy existing chart if it exists
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
      }

      const ctx = chartRef.current.getContext("2d");
      if (ctx) {
        chartInstanceRef.current = new Chart(ctx, {
          type: "bar",
          data: {
            labels: ["Ordinary Income", "Capital Gains", "Section 1250", "Net Effect"],
            datasets: [
              {
                label: "Tax Impact ($)",
                data: [45000, 25000, 15000, 85000],
                backgroundColor: [
                  "#ef4444",
                  "#10b981",
                  "#f59e0b",
                  "#3b82f6",
                ],
                borderWidth: 0,
                borderRadius: 4,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                display: false,
              },
            },
            scales: {
              y: {
                beginAtZero: true,
                ticks: {
                  callback: function (value) {
                    return "$" + Number(value).toLocaleString();
                  },
                },
              },
            },
          },
        });
      }
    }

    // Cleanup function
    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [document]);

  const handleDownloadPDF = () => {
    if (document?.documentId) {
      downloadPdfMutation.mutate(document.documentId);
    }
  };

  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <Card className="bg-white rounded-xl shadow-lg border border-gray-200">
      <CardHeader className="p-6 border-b border-gray-200">
        <CardTitle className="text-xl font-semibold text-gray-900 flex items-center">
          <Eye className="text-blue-600 mr-3 h-5 w-5" />
          Document Preview
        </CardTitle>
        <p className="text-gray-600 mt-1">Live preview of your tax planning document</p>
      </CardHeader>

      {/* Document Preview Content */}
      <CardContent className="p-6">
        <div className="bg-gray-50 max-h-96 overflow-y-auto rounded-lg">
          {document ? (
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 space-y-4">
              <div className="text-center border-b border-gray-200 pb-4">
                <h2 className="text-2xl font-bold text-gray-900">{document.title}</h2>
                <p className="text-gray-600 mt-2">Comprehensive Tax Planning Report</p>
                <div className="flex justify-center items-center mt-3 text-sm text-gray-500">
                  <i className="fas fa-calendar mr-2"></i>
                  <span>Generated: {currentDate}</span>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-gray-900">Table of Contents</h3>
                <ul className="space-y-2 text-sm">
                  {document.tableOfContents?.map((item: any, index: number) => (
                    <li key={index} className="flex justify-between border-b border-dotted border-gray-300 pb-1">
                      <span className="text-gray-700">{item.title}</span>
                      <span className="text-gray-500">{item.page}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Sample Content Section */}
              <div className="border-t border-gray-200 pt-4">
                <h4 className="font-semibold text-gray-900 mb-2">Executive Summary</h4>
                <p className="text-sm text-gray-700 leading-relaxed">
                  This analysis examines the tax implications based on your specific fact pattern. 
                  Key considerations include applicable tax regulations, optimization opportunities, 
                  and strategic recommendations for implementation.
                </p>
              </div>

              {/* Sample Chart Preview */}
              <div className="border-t border-gray-200 pt-4">
                <h4 className="font-semibold text-gray-900 mb-3">Tax Impact Analysis</h4>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <canvas ref={chartRef} width="300" height="150"></canvas>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 text-center">
              <div className="text-gray-400 mb-4">
                <FileText className="h-16 w-16 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-600 mb-2">No Document Generated</h3>
                <p className="text-sm text-gray-500">
                  Complete the fact pattern form to generate your tax planning document preview.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-6 border-t border-gray-200 pt-6 bg-gray-50 -mx-6 -mb-6 px-6 pb-6 rounded-b-xl">
          <div className="flex space-x-3">
            <Button
              variant="outline"
              disabled={!document}
              className="flex-1 border border-gray-300 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-50 transition-colors duration-200"
            >
              <Search className="mr-2 h-4 w-4" />
              Full Preview
            </Button>
            <Button
              onClick={handleDownloadPDF}
              disabled={!document || downloadPdfMutation.isPending}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-medium transition-colors duration-200"
            >
              {downloadPdfMutation.isPending ? (
                <>
                  <LoadingSpinner className="mr-2" />
                  Generating...
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Download PDF
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Add missing FileText import
import { FileText } from "lucide-react";
