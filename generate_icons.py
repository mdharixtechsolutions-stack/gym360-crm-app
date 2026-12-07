import os
from PIL import Image

squircle_img = Image.open('/Users/shyamkrishna/Documents/GYM/public/gym360-logo-1024.png').convert('RGBA')
round_img = Image.open('/Users/shyamkrishna/Documents/GYM/public/gym360-logo-round-1024.png').convert('RGBA')

android_res = {
    'mipmap-mdpi': 48,
    'mipmap-hdpi': 72,
    'mipmap-xhdpi': 96,
    'mipmap-xxhdpi': 144,
    'mipmap-xxxhdpi': 192,
}

res_dir = '/Users/shyamkrishna/Documents/GYM/gym360_client_app/android/app/src/main/res'

for folder, size in android_res.items():
    target_folder = os.path.join(res_dir, folder)
    os.makedirs(target_folder, exist_ok=True)
    
    # Standard icon
    standard_resized = squircle_img.resize((size, size), Image.Resampling.LANCZOS)
    standard_resized.save(os.path.join(target_folder, 'ic_launcher.png'))
    
    # Round icon
    round_resized = round_img.resize((size, size), Image.Resampling.LANCZOS)
    round_resized.save(os.path.join(target_folder, 'ic_launcher_round.png'))
    print(f"Generated Android {folder} ({size}x{size})")

# Web App Icons for Flutter Web
web_icons_dir = '/Users/shyamkrishna/Documents/GYM/gym360_client_app/web/icons'
os.makedirs(web_icons_dir, exist_ok=True)

squircle_img.resize((192, 192), Image.Resampling.LANCZOS).save(os.path.join(web_icons_dir, 'Icon-192.png'))
squircle_img.resize((512, 512), Image.Resampling.LANCZOS).save(os.path.join(web_icons_dir, 'Icon-512.png'))
round_img.resize((192, 192), Image.Resampling.LANCZOS).save(os.path.join(web_icons_dir, 'Icon-maskable-192.png'))
round_img.resize((512, 512), Image.Resampling.LANCZOS).save(os.path.join(web_icons_dir, 'Icon-maskable-512.png'))

# Web favicon
web_fav = squircle_img.resize((64, 64), Image.Resampling.LANCZOS)
web_fav.save('/Users/shyamkrishna/Documents/GYM/gym360_client_app/web/favicon.png')

# Root & Dist Web Favicons
web_fav.save('/Users/shyamkrishna/Documents/GYM/public/favicon.png')
squircle_img.save('/Users/shyamkrishna/Documents/GYM/public/favicon.ico', format='ICO', sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])

# Copy to public/client and dist
client_pub_icons = '/Users/shyamkrishna/Documents/GYM/public/client/icons'
os.makedirs(client_pub_icons, exist_ok=True)
squircle_img.resize((192, 192), Image.Resampling.LANCZOS).save(os.path.join(client_pub_icons, 'Icon-192.png'))
squircle_img.resize((512, 512), Image.Resampling.LANCZOS).save(os.path.join(client_pub_icons, 'Icon-512.png'))
web_fav.save('/Users/shyamkrishna/Documents/GYM/public/client/favicon.png')

if os.path.exists('/Users/shyamkrishna/Documents/GYM/dist'):
    web_fav.save('/Users/shyamkrishna/Documents/GYM/dist/favicon.png')
    squircle_img.save('/Users/shyamkrishna/Documents/GYM/dist/favicon.ico', format='ICO', sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])

dist_icons = '/Users/shyamkrishna/Documents/GYM/dist/client/icons'
if os.path.exists('/Users/shyamkrishna/Documents/GYM/dist/client'):
    os.makedirs(dist_icons, exist_ok=True)
    squircle_img.resize((192, 192), Image.Resampling.LANCZOS).save(os.path.join(dist_icons, 'Icon-192.png'))
    squircle_img.resize((512, 512), Image.Resampling.LANCZOS).save(os.path.join(dist_icons, 'Icon-512.png'))
    web_fav.save('/Users/shyamkrishna/Documents/GYM/dist/client/favicon.png')

print("All Android and Web icons updated successfully!")
