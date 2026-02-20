from PIL import Image
import os

# Paths
source_path = "/Users/johanson/.gemini/antigravity/brain/e4c9d006-9af1-4614-aa7e-45e20156c055/hypeform_logo_materials_1771430969778.png"

try:
    img = Image.open(source_path)
    width, height = img.size
    cell_w = width / 3
    
    # Common Insets
    inset_x = cell_w * 0.2
    inset_y = height * 0.25

    # 1. Crop Center (Color) -> public/logo_color.png
    left_c = cell_w
    crop_box_c = (left_c + inset_x, 0 + inset_y, (left_c + cell_w) - inset_x, height - inset_y)
    img.crop(crop_box_c).save("public/logo_color.png")
    print("Saved public/logo_color.png")

    # 2. Crop Right (Dark) -> public/logo_dark_mode.png
    left_r = cell_w * 2
    crop_box_r = (left_r + inset_x, 0 + inset_y, (left_r + cell_w) - inset_x, height - inset_y)
    img.crop(crop_box_r).save("public/logo_dark_mode.png")
    print("Saved public/logo_dark_mode.png")
    
except Exception as e:
    print(f"Error: {e}")
