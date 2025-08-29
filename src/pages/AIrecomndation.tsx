import { PageLayout } from "@/components/layout/PageLayout";
<<<<<<< HEAD
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChangeEvent, useState, useEffect } from "react"; // Import useEffect
import { useToast } from "@/hooks/use-toast";
import { Leaf, Beaker } from "lucide-react";

// Extend the interface to include nutrientDeficiencies
interface NutrientDeficiency {
    nutrient: string;
    level: number | null;
    optimal: number | null;
    status: string;
}
=======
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
>>>>>>> dfcb9e1769ac0b39d415b5944bc8b8800a0e64af

interface DiseaseAnalysis {
  disease: string;
  confidence: number;
  fertilizer: string;
  treatment: string;
  cause: string;
  yieldImpact: string;
<<<<<<< HEAD
  nutrientDeficiencies?: NutrientDeficiency[]; // Make optional if not always present
}

interface ImageUploadProps {
  selectedImage: string | null;
  onImageSelect: (imageUrl: string, file: File) => void;
}

export function ImageUpload({ selectedImage, onImageSelect }: ImageUploadProps) {
  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      onImageSelect(imageUrl, file);
    }
  };

  return (
    <div className="flex flex-col items-center space-y-2">
      <input
        type="file"
        accept="image/*"
        onChange={handleImageChange}
        className="block w-full text-sm text-gray-500
          file:mr-4 file:py-2 file:px-4
          file:rounded-full file:border-0
          file:text-sm file:font-semibold
          file:bg-green-50 file:text-green-700
          hover:file:bg-green-100"
      />
      {selectedImage && (
        <img
          src={selectedImage}
          alt="Selected"
          className="mt-2 max-h-48 rounded shadow"
        />
      )}
    </div>
  );
=======
  nutrientDeficiencies: Array<{
    nutrient: string;
    level: number;
    optimal: number;
    status: "deficient" | "optimal" | "excess"
  }>;
>>>>>>> dfcb9e1769ac0b39d415b5944bc8b8800a0e64af
}

export default function AIRecommendations() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
<<<<<<< HEAD
  const [fileObject, setFileObject] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<DiseaseAnalysis | null>(null);
  const [allDiseasesData, setAllDiseasesData] = useState<Record<string, DiseaseAnalysis> | null>(null); // New state for all diseases
  const { toast } = useToast();

  // Fetch all disease data on component mount
  useEffect(() => {
    const fetchAllDiseases = async () => {
      try {
        const response = await fetch("http://localhost:5000/diseases"); // New endpoint
        const data = await response.json();
        if (response.ok) {
          setAllDiseasesData(data);
        } else {
          console.error("Failed to fetch all disease data:", data.error);
          toast({
            title: "Error",
            description: "Could not load disease information.",
          });
        }
      } catch (err) {
        console.error("Network error fetching disease data:", err);
        toast({
          title: "Network Error",
          description: "Could not connect to backend to load disease data.",
        });
      }
    };

    fetchAllDiseases();
  }, [toast]); // Run once on mount

  const handleImageSelect = (imageUrl: string, file: File) => {
    setSelectedImage(imageUrl);
    setFileObject(file);
    setAnalysis(null); // Clear previous analysis when a new image is selected
  };

  const handleAnalyze = async () => {
    console.log("Current fileObject:", fileObject);
    if (!fileObject) {
      toast({ title: "Error", description: "Please upload an image first." });
      return;
    }

    setIsAnalyzing(true);
    setAnalysis(null);

    const formData = new FormData();
    formData.append("file", fileObject);

    try {
      const response = await fetch("http://localhost:5000/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setAnalysis(data); // This data should now contain all fields from the backend
        toast({
          title: "Analysis Complete",
          description: "Disease detection analysis finished successfully.",
        });
      } else {
        toast({
          title: "Analysis Failed",
          description: data.error || "Something went wrong.",
        });
      }
    } catch (err) {
      toast({
        title: "Network Error",
        description: "Could not connect to backend.",
      });
    } finally { // Use finally to ensure isAnalyzing is always set to false
        setIsAnalyzing(false);
=======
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
>>>>>>> dfcb9e1769ac0b39d415b5944bc8b8800a0e64af
    }
  };

  return (
<<<<<<< HEAD
    <PageLayout title="AI Recommendations">
      <div className="grid gap-6 md:grid-cols-2">
        {/* Disease Detection Section */}
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Leaf className="h-6 w-6 text-green-600" />
              <div>
                <CardTitle>Crop Disease Detection</CardTitle>
                <CardDescription>
                  Upload an image of your crop leaves to detect diseases and get treatment recommendations
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <ImageUpload
                selectedImage={selectedImage}
                onImageSelect={handleImageSelect}
              />
              <Button
                onClick={handleAnalyze}
                disabled={!selectedImage || isAnalyzing}
                className="w-full"
              >
                {isAnalyzing ? "Analyzing..." : "Analyze Image"}
              </Button>

              {analysis && (
                <div className="space-y-4 mt-4">
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-medium text-green-800">Detected Disease</h4>
                      <span className="text-sm bg-green-200 text-green-800 px-2 py-1 rounded">
                        {analysis.confidence !== null ? `${analysis.confidence.toFixed(2)}% confidence` : 'N/A'}
                      </span>
                    </div>
                    <p className="text-green-700 font-semibold mb-2">{analysis.disease || "No disease detected / Unknown disease"}</p>
                    <h4 className="font-medium text-green-800 mt-4 mb-2">Cause</h4>
                    <p className="text-green-700 text-sm">{analysis.cause || "Information not available."}</p>
                  </div>

                  <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
                    <h4 className="font-medium text-amber-800 mb-2">Recommended Treatment</h4>
                    <p className="text-amber-700 text-sm">{analysis.treatment || "No specific treatment recommended."}</p>
                  </div>

                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <h4 className="font-medium text-blue-800 mb-2">Recommended Fertilizer</h4>
                    <p className="text-blue-700 text-sm">{analysis.fertilizer || "No specific fertilizer recommended."}</p>
                  </div>

                  {/* Nutrient Deficiencies Section (dynamically rendered) */}
                  {analysis.nutrientDeficiencies && analysis.nutrientDeficiencies.length > 0 && (
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                      <h4 className="font-medium text-gray-800 mb-3">Nutrient Deficiencies</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                        {analysis.nutrientDeficiencies.map((n, index) => (
                          <div key={index} className="flex justify-between items-center bg-white p-2 rounded shadow-sm border border-gray-100">
                            <span className="font-medium text-gray-700">{n.nutrient}:</span>
                            <span className={`px-2 py-0.5 rounded ${
                                n.status === "deficient" || n.status === "severely deficient" ? 'bg-red-100 text-red-700' :
                                n.status === "optimal" ? 'bg-green-100 text-green-700' :
                                'bg-gray-100 text-gray-700'
                            }`}>
                                {n.level !== null ? `${n.level}% (${n.status})` : 'N/A'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Yield Prediction Section */}
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Beaker className="h-6 w-6 text-blue-600" />
              <div>
                <CardTitle>Yield Prediction</CardTitle>
                <CardDescription>
                  Based on current crop health and historical data
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analysis && (
                <div className="bg-red-50 p-4 rounded-lg border border-red-200 mb-4">
                  <h4 className="font-medium text-red-800 mb-2">Disease Impact on Yield</h4>
                  <p className="text-red-700 text-sm">{analysis.yieldImpact || "No specific yield impact information."}</p>
                </div>
              )}

              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h4 className="font-medium text-blue-800 mb-2">Current Season Prediction</h4>
                <div className="flex justify-between items-center">
                  <p className="text-blue-700">Estimated Yield</p>
                  <span className="text-lg font-semibold text-blue-800">4.2 tons/acre</span> {/* This is still static */}
                </div>
              </div>

              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <h4 className="font-medium text-green-800 mb-2">Yield Optimization Tips</h4>
                <ul className="text-green-700 text-sm space-y-2">
                  <li>• Maintain consistent irrigation schedule</li>
                  <li>• Monitor soil nutrient levels weekly</li>
                  <li>• Apply recommended fertilizers on schedule</li>
                  {/* These tips could also be dynamic based on the disease detected or overall nutrient data */}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
=======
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
>>>>>>> dfcb9e1769ac0b39d415b5944bc8b8800a0e64af
      </div>
    </PageLayout>
  );
}