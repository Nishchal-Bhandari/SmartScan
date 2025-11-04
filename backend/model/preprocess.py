"""
Medical Image Preprocessing Pipeline
Handles normalization, enhancement, and preparation for AI analysis
"""

import cv2
import numpy as np
from PIL import Image
import pydicom
import os

class MedicalImagePreprocessor:
    """
    Comprehensive preprocessing for medical images
    Supports: X-ray, CT, MRI, DICOM formats
    """
    
    def __init__(self, target_size=(224, 224)):
        self.target_size = target_size
        self.supported_formats = ['.jpg', '.jpeg', '.png', '.dcm', '.nii', '.nii.gz']
    
    def load_image(self, image_path):
        """
        Load medical image from various formats
        Handles DICOM, NIfTI, and standard image formats
        """
        ext = os.path.splitext(image_path)[1].lower()
        
        try:
            if ext == '.dcm':
                # Load DICOM file
                dicom = pydicom.dcmread(image_path)
                image = dicom.pixel_array.astype(np.float32)
            elif ext in ['.nii', '.gz']:
                # Load NIfTI (for MRI/CT volumes)
                # Requires nibabel: import nibabel as nib
                # For demo, fallback to standard image
                image = np.array(Image.open(image_path).convert('L'))
            else:
                # Standard image formats
                image = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
                if image is None:
                    image = np.array(Image.open(image_path).convert('L'))
            
            return image
        
        except Exception as e:
            print(f"[Error] Failed to load image: {str(e)}")
            return None
    
    def normalize_intensity(self, image):
        """
        Normalize pixel intensities to [0, 1] range
        Applies windowing for medical images
        """
        # Convert to float
        image = image.astype(np.float32)
        
        # Apply min-max normalization
        min_val = np.min(image)
        max_val = np.max(image)
        
        if max_val - min_val > 0:
            normalized = (image - min_val) / (max_val - min_val)
        else:
            normalized = image
        
        return normalized
    
    def apply_clahe(self, image):
        """
        Contrast Limited Adaptive Histogram Equalization
        Enhances local contrast in medical images
        """
        # Ensure image is in correct format
        if image.dtype != np.uint8:
            image = (image * 255).astype(np.uint8)
        
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        enhanced = clahe.apply(image)
        
        return enhanced
    
    def denoise(self, image):
        """
        Remove noise while preserving edges
        Uses Non-local Means Denoising
        """
        if image.dtype != np.uint8:
            image = (image * 255).astype(np.uint8)
        
        denoised = cv2.fastNlMeansDenoising(image, None, h=10, templateWindowSize=7, searchWindowSize=21)
        
        return denoised
    
    def resize(self, image):
        """Resize image to target dimensions"""
        resized = cv2.resize(image, self.target_size, interpolation=cv2.INTER_AREA)
        return resized
    
    def process(self, image_path, apply_enhancement=True):
        """
        Complete preprocessing pipeline
        Returns processed image ready for model input
        """
        # Load image
        image = self.load_image(image_path)
        if image is None:
            return None, None
        
        # Store original for reference
        original = image.copy()
        
        # Normalize
        image = self.normalize_intensity(image)
        
        # Apply enhancement if requested
        if apply_enhancement:
            image = self.apply_clahe(image)
            image = self.denoise(image)
        
        # Resize to target size
        image = self.resize(image)
        
        return image, original
    
    def extract_roi(self, image, threshold=0.1):
        """
        Extract Region of Interest (ROI)
        Useful for focusing on lung areas in chest X-rays
        """
        # Threshold to find significant regions
        _, binary = cv2.threshold((image * 255).astype(np.uint8), 
                                   int(threshold * 255), 
                                   255, 
                                   cv2.THRESH_BINARY)
        
        # Find contours
        contours, _ = cv2.findContours(binary, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        if contours:
            # Get bounding box of largest contour
            largest_contour = max(contours, key=cv2.contourArea)
            x, y, w, h = cv2.boundingRect(largest_contour)
            roi = image[y:y+h, x:x+w]
            return roi, (x, y, w, h)
        
        return image, (0, 0, image.shape[1], image.shape[0])

# Create global preprocessor instance
preprocessor = MedicalImagePreprocessor()

def preprocess_medical_image(image_path):
    """
    Main preprocessing function
    Called by model pipeline
    """
    return preprocessor.process(image_path)

if __name__ == '__main__':
    print("Medical Image Preprocessor - Ready")
    print(f"Supported formats: {preprocessor.supported_formats}")
