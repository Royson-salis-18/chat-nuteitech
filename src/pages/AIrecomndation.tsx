import { PageLayout } from "@/components/layout/PageLayout";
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

interface DiseaseAnalysis {
  disease: string;
  confidence: number;
  fertilizer: string;
  treatment: string;
  cause: string;
  yieldImpact: string;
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
}

export default function AIRecommendations() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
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
    }
  };

  return (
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
      </div>
    </PageLayout>
  );
}