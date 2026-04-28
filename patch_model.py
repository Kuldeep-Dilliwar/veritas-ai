import h5py
import json

def fix_config(config):
    if isinstance(config, dict):
        if 'class_name' in config and 'config' in config:
            cls_name = config['class_name']
            cfg = config['config']
            
            # Fix initializers
            if cls_name in ['RandomUniform', 'RandomNormal', 'Zeros', 'Ones', 'VarianceScaling']:
                if 'dtype' in cfg:
                    print(f"Removing 'dtype' from {cls_name}")
                    del cfg['dtype']
                
                if cls_name == 'RandomUniform':
                    if cfg.get('minval') is None:
                        print(f"Fixing minval in {cls_name}")
                        cfg['minval'] = -0.05
                    if cfg.get('maxval') is None:
                        print(f"Fixing maxval in {cls_name}")
                        cfg['maxval'] = 0.05
                
                if cls_name == 'RandomNormal':
                    if cfg.get('mean') is None:
                        cfg['mean'] = 0.0
                    if cfg.get('stddev') is None:
                        cfg['stddev'] = 0.05
            
            # BatchNormalization sometimes has issues too
            if cls_name == 'BatchNormalization':
                if 'dtype' in cfg:
                    print(f"Removing 'dtype' from {cls_name}")
                    del cfg['dtype']

        for key, value in config.items():
            fix_config(value)
    elif isinstance(config, list):
        for item in config:
            fix_config(item)

def patch_model(file_path):
    with h5py.File(file_path, 'r+') as f:
        # Patch model_config
        if 'model_config' in f.attrs:
            config_str = f.attrs['model_config']
            if isinstance(config_str, bytes):
                config_str = config_str.decode('utf-8')
            
            config = json.loads(config_str)
            fix_config(config)
            
            f.attrs['model_config'] = json.dumps(config).encode('utf-8')
            print("Successfully patched model_config")
        
        # Patch training_config
        if 'training_config' in f.attrs:
            config_str = f.attrs['training_config']
            if isinstance(config_str, bytes):
                config_str = config_str.decode('utf-8')
            
            config = json.loads(config_str)
            if 'optimizer_config' in config:
                opt_config = config['optimizer_config']
                if 'config' in opt_config:
                    inner_cfg = opt_config['config']
                    if 'lr' in inner_cfg:
                        print("Replacing 'lr' with 'learning_rate' in training_config")
                        inner_cfg['learning_rate'] = inner_cfg.pop('lr')
            
            f.attrs['training_config'] = json.dumps(config).encode('utf-8')
            print("Successfully patched training_config")
        else:
            print("No training_config found in attributes")

if __name__ == "__main__":
    patch_model('backend/model.h5')
