class AudioSystem {
    constructor() {
        this.audioContext = null;
        this.sounds = {};
        this.initAudio();
    }

    initAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.createSounds();
        } catch (error) {
            console.warn('Audio not supported:', error);
        }
    }

    createSounds() {
        // Jump/Boost sound - sci-fi energy pulse
        this.sounds.jump = this.createSoundBuffer([
            { freq: 300, duration: 0.1, type: 'sine' },
            { freq: 500, duration: 0.05, type: 'square' },
            { freq: 800, duration: 0.05, type: 'sine' }
        ]);

        // Score sound - successful data transfer
        this.sounds.score = this.createSoundBuffer([
            { freq: 600, duration: 0.1, type: 'sine' },
            { freq: 800, duration: 0.1, type: 'sine' },
            { freq: 1000, duration: 0.2, type: 'sine' }
        ]);

        // Game over sound - system failure
        this.sounds.gameOver = this.createSoundBuffer([
            { freq: 200, duration: 0.3, type: 'sawtooth' },
            { freq: 150, duration: 0.3, type: 'square' },
            { freq: 100, duration: 0.4, type: 'sine' }
        ]);

        // Background ambient hum
        this.sounds.ambient = this.createAmbientsound();
    }

    createSoundBuffer(notes) {
        if (!this.audioContext) return null;

        const totalDuration = notes.reduce((sum, note) => sum + note.duration, 0);
        const sampleRate = this.audioContext.sampleRate;
        const buffer = this.audioContext.createBuffer(1, sampleRate * totalDuration, sampleRate);
        const channelData = buffer.getChannelData(0);

        let currentTime = 0;
        notes.forEach(note => {
            const startSample = Math.floor(currentTime * sampleRate);
            const endSample = Math.floor((currentTime + note.duration) * sampleRate);
            
            for (let i = startSample; i < endSample; i++) {
                const time = i / sampleRate - currentTime;
                const envelope = Math.exp(-time * 3); // Exponential decay
                
                let sample = 0;
                switch (note.type) {
                    case 'sine':
                        sample = Math.sin(2 * Math.PI * note.freq * time);
                        break;
                    case 'square':
                        sample = Math.sign(Math.sin(2 * Math.PI * note.freq * time));
                        break;
                    case 'sawtooth':
                        sample = 2 * (time * note.freq % 1) - 1;
                        break;
                }
                
                channelData[i] = sample * envelope * 0.3;
            }
            currentTime += note.duration;
        });

        return buffer;
    }

    createAmbientsound() {
        if (!this.audioContext) return null;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(60, this.audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.05, this.audioContext.currentTime);
        
        oscillator.connect(gainNode);
        return { oscillator, gainNode };
    }

    playSound(soundName) {
        if (!this.audioContext || !this.sounds[soundName]) return;

        // Resume audio context if suspended (required for user interaction)
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        if (soundName === 'ambient' && this.sounds.ambient) {
            const { oscillator, gainNode } = this.sounds.ambient;
            gainNode.connect(this.audioContext.destination);
            oscillator.start();
            return;
        }

        const source = this.audioContext.createBufferSource();
        const gainNode = this.audioContext.createGain();
        
        source.buffer = this.sounds[soundName];
        gainNode.gain.setValueAtTime(0.5, this.audioContext.currentTime);
        
        source.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        source.start();
    }

    stopAmbient() {
        if (this.sounds.ambient && this.sounds.ambient.oscillator) {
            try {
                this.sounds.ambient.oscillator.stop();
                this.sounds.ambient = this.createAmbientsound();
            } catch (error) {
                // Oscillator already stopped
            }
        }
    }
}

// Global audio system instance
const audioSystem = new AudioSystem();