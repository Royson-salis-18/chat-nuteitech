import { PageLayout } from "@/components/layout/PageLayout";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import axios from "axios";
import { ImageUpload } from "@/components/chat/ImageUpload";
import { Leaf, Beaker, LineChart, AlertCircle, BarChart } from "lucide-react";
import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface DiseaseAnalysis {
  disease: string;
  confidence: number;
  fertilizer: string;
  treatment: string;
  cause: string;
  yieldImpact: string;
  nutrientDeficiencies: Array<{
    nutrient: string;
    level: number;
    optimal: number;
    status: "deficient" | "optimal" | "excess"
  }>;
}

export default function AIRecommendations() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<DiseaseAnalysis | null>(null);
  const { toast } = useToast();

  const handleapi = async () => {
    if (!selectedImage) return;

    setIsAnalyzing(true);

    // Prepare the form data for image upload
    const formData = new FormData();
    formData.append("image", selectedImage); // Assuming selectedImage is a file

    try {
      // Call your disease detection API here 
      const response = await axios.post('/api/disease-analysis', formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      // Assuming API responds with disease analysis and nutrient deficiencies
      const data = response.data;
      setAnalysis(data);

      toast({
        title: "Analysis Complete",
        description: "Disease detection analysis finished successfully.",
      });
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: "There was an error processing the image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    // Simulate analysis
    setTimeout(() => {
      setIsAnalyzing(false);
      // Simulated analysis result with nutrient deficiencies
      setAnalysis({
        disease: "Leaf Rust",
        confidence: 92.5,
        fertilizer: "Potassium-rich fertilizer",
        treatment: "Apply fungicide with copper compounds and maintain proper air circulation between plants.",
        cause: "Leaf rust is caused by fungal pathogen Puccinia triticina. The disease thrives in humid conditions with temperatures between 15-22°C.",
        yieldImpact: "Expected yield reduction of 25-30% if left untreated. Early detection and treatment can minimize losses to 5-10%.",
        nutrientDeficiencies: [
          { nutrient: "Nitrogen (N)", level: 85, optimal: 100, status: "deficient" },
          { nutrient: "Phosphorus (P)", level: 92, optimal: 100, status: "optimal" },
          { nutrient: "Potassium (K)", level: 52, optimal: 100, status: "deficient" },
          { nutrient: "Calcium (Ca)", level: 78, optimal: 100, status: "deficient" },
          { nutrient: "Magnesium (Mg)", level: 90, optimal: 100, status: "optimal" },
          { nutrient: "Sulfur (S)", level: 95, optimal: 100, status: "optimal" },
          { nutrient: "Iron (Fe)", level: 88, optimal: 100, status: "optimal" }
        ]
      });
      toast({
        title: "Analysis Complete",
        description: "Disease detection analysis finished successfully.",
      });
    }, 2000);
  };

  const getStatusColor = (status) => {
    switch(status) {
      case "deficient": return "#ef4444";
      case "optimal": return "#16a34a";
      case "excess": return "#f59e0b";
      default: return "#64748b";
    }
  };

  return (
    <PageLayout title="Agricultural Analysis Dashboard">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-medium text-slate-800">Agricultural Analysis Dashboard</h1>
          <p className="text-slate-500 mt-2">Advanced crop health monitoring and yield optimization system</p>
        </div>
        
        <div className="grid gap-8 md:grid-cols-2">
          {/* Disease Detection Section */}
          <Card className="md:col-span-2 border-slate-200 shadow-sm">
            <CardHeader className="border-b border-slate-100 bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-50 rounded-full">
                  <Leaf className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <CardTitle className="text-slate-800 font-serif">Crop Disease Analysis</CardTitle>
                  <CardDescription className="text-slate-500">
                    Upload foliage imagery for pathogen identification and remediation guidance
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-6">
                <ImageUpload 
                  selectedImage={selectedImage} 
                  onImageSelect={setSelectedImage}
                />
                <Button 
                  onClick={handleAnalyze} 
                  disabled={!selectedImage || isAnalyzing}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {isAnalyzing ? "Processing Analysis..." : "Analyze Specimen"}
                </Button>

                {analysis && (
                  <div className="space-y-6 mt-6">
                    <div className="bg-slate-50 p-6 rounded-lg border border-slate-200">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="font-medium text-slate-800 font-serif">Pathogen Identification</h4>
                        <span className="text-sm bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-xs font-medium">
                          {analysis.confidence}% confidence
                        </span>
                      </div>
                      <p className="text-emerald-700 font-medium mb-4 text-lg">{analysis.disease}</p>
                      <div className="flex items-start gap-2 mt-4">
                        <AlertCircle className="h-5 w-5 text-slate-500 mt-0.5" />
                        <div>
                          <h4 className="font-medium text-slate-700 mb-1">Etiology</h4>
                          <p className="text-slate-600 text-sm leading-relaxed">{analysis.cause}</p>
                        </div>
                      </div>
                    </div>

                    {/* Nutrient Deficiency Graph */}
                    <div className="bg-slate-50 p-6 rounded-lg border border-slate-200">
                      <div className="flex items-center gap-2 mb-4">
                        <BarChart className="h-5 w-5 text-slate-700" />
                        <h4 className="font-medium text-slate-800 font-serif">Soil Nutrient Analysis</h4>
                      </div>
                      
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <RechartsBarChart
                            data={analysis.nutrientDeficiencies}
                            margin={{ top: 5, right: 30, left: 20, bottom: 60 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis 
                              dataKey="nutrient" 
                              tick={{ fontSize: 12, fill: '#64748b' }}
                              angle={-45}
                              textAnchor="end"
                              height={60}
                            />
                            <YAxis 
                              label={{ value: 'Levels (%)', angle: -90, position: 'insideLeft', style: { fill: '#64748b', fontSize: 12 } }}
                              tick={{ fontSize: 12, fill: '#64748b' }}
                            />
                            <Tooltip 
                              formatter={(value, name, props) => [`${value}%`, 'Current Level']}
                              labelFormatter={(label) => `Nutrient: ${label}`}
                              contentStyle={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}
                            />
                            <Bar 
                              dataKey="level" 
                              name="Current Level" 
                              radius={[4, 4, 0, 0]}
                            >
                              {analysis.nutrientDeficiencies.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={getStatusColor(entry.status)} />
                              ))}
                            </Bar>
                            <Bar 
                              dataKey="optimal" 
                              name="Optimal Level" 
                              fill="#94a3b8" 
                              radius={[4, 4, 0, 0]} 
                              fillOpacity={0.3}
                            />
                          </RechartsBarChart>
                        </ResponsiveContainer>
                      </div>
                      
                      <div className="mt-4 px-2">
                        <h5 className="text-sm font-medium text-slate-700 mb-2">Deficiency Summary</h5>
                        <div className="flex flex-wrap gap-2">
                          {analysis.nutrientDeficiencies
                            .filter(item => item.status === "deficient")
                            .map((item, index) => (
                              <div key={index} className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-xs font-medium">
                                {item.nutrient}: {item.level}% of optimal
                              </div>
                            ))}
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-50 p-6 rounded-lg border border-slate-200">
                      <div className="flex items-start gap-2 mb-4">
                        <Beaker className="h-5 w-5 text-amber-600 mt-0.5" />
                        <div>
                          <h4 className="font-medium text-slate-700 mb-1 font-serif">Recommended Treatment Protocol</h4>
                          <p className="text-slate-600 text-sm leading-relaxed">{analysis.treatment}</p>
                        </div>
                      </div>
                      
                      <div className="h-px bg-slate-200 my-4"></div>
                      
                      <div className="flex items-start gap-2">
                        <Leaf className="h-5 w-5 text-emerald-600 mt-0.5" />
                        <div>
                          <h4 className="font-medium text-slate-700 mb-1 font-serif">Recommended Fertilization</h4>
                          <p className="text-slate-600 text-sm leading-relaxed">{analysis.fertilizer}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Yield Prediction Section */}
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="border-b border-slate-100 bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 rounded-full">
                  <LineChart className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-slate-800 font-serif">Yield Projection</CardTitle>
                  <CardDescription className="text-slate-500">
                    Current growth trajectory analysis
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                {analysis && (
                  <div className="bg-slate-50 p-5 rounded-lg border border-slate-200 mb-4">
                    <h4 className="font-medium text-slate-800 mb-3 font-serif">Pathogen Impact Assessment</h4>
                    <p className="text-slate-600 text-sm leading-relaxed">{analysis.yieldImpact}</p>
                  </div>
                )}
                
                <div className="bg-slate-50 p-5 rounded-lg border border-slate-200">
                  <h4 className="font-medium text-slate-800 mb-3 font-serif">Current Season Projection</h4>
                  <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                    <p className="text-slate-600">Estimated Yield</p>
                    <span className="text-lg font-serif font-medium text-blue-800">4.2 tons/acre</span>
                  </div>
                  <div className="flex justify-between items-center pt-3">
                    <p className="text-slate-600">Historical Average</p>
                    <span className="text-sm font-medium text-slate-800">3.9 tons/acre</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Optimization Tips Section */}
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="border-b border-slate-100 bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-50 rounded-full">
                  <Beaker className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <CardTitle className="text-slate-800 font-serif">Optimization Protocol</CardTitle>
                  <CardDescription className="text-slate-500">
                    Recommended practices for optimal yield
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="bg-slate-50 p-5 rounded-lg border border-slate-200">
                <h4 className="font-medium text-slate-800 mb-3 font-serif">Agricultural Management Recommendations</h4>
                <ul className="text-slate-600 text-sm space-y-3">
                  <li className="flex items-start gap-2">
                    <div className="h-5 w-5 flex items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-xs mt-0.5">1</div>
                    <span>Maintain precise irrigation schedule: 25mm weekly, adjusted for precipitation</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="h-5 w-5 flex items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-xs mt-0.5">2</div>
                    <span>Conduct weekly soil nutrient analysis, focusing on nitrogen and potassium levels</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="h-5 w-5 flex items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-xs mt-0.5">3</div>
                    <span>Apply recommended fertilizers according to soil composition profile</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageLayout>
  );
}