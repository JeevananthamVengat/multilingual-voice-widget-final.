"""
VOICE AGENT — Advanced Real-time Pipeline
==========================================
This guide explains how to upgrade the built-in Voice Agent
(which uses MediaRecorder + Groq REST API) to a fully streaming,
sub-200ms latency real-time pipeline using open-source tools.

OPTION A: Pipecat (Daily.co, open-source)
==========================================
GitHub: https://github.com/pipecat-ai/pipecat
- Connects STT (Deepgram/Whisper) + LLM (Groq) + TTS (ElevenLabs/Cartesia)
- Real-time WebSocket streaming, interruption handling
- Python backend

Install:
  pip install pipecat-ai[daily,groq,elevenlabs]

Example pipeline (pipecat_agent.py):

  from pipecat.pipeline.pipeline import Pipeline
  from pipecat.services.groq import GroqSTTService, GroqLLMService
  from pipecat.services.elevenlabs import ElevenLabsTTSService
  from pipecat.transports.services.daily import DailyTransport

  transport = DailyTransport(room_url, token, "Voice Agent",
      DailyParams(audio_in_enabled=True, audio_out_enabled=True))

  stt = GroqSTTService(api_key=GROQ_API_KEY, model="whisper-large-v3")
  llm = GroqLLMService(api_key=GROQ_API_KEY, model="llama-3.1-70b-versatile")
  tts = ElevenLabsTTSService(api_key=ELEVEN_API_KEY, voice_id="your_voice_id")

  pipeline = Pipeline([transport.input(), stt, llm, tts, transport.output()])
  await pipeline.run()


OPTION B: LiveKit Agents (open-source)
========================================
GitHub: https://github.com/livekit/agents
- Full-stack Voice Agent SDK
- Python, supports Groq STT + LLM + any TTS

Install:
  pip install livekit-agents livekit-plugins-groq livekit-plugins-silero

Example (livekit_agent.py):

  from livekit.agents import AutoSubscribe, JobContext, WorkerOptions, cli, llm
  from livekit.agents.voice_assistant import VoiceAssistant
  from livekit.plugins import groq, silero

  async def entrypoint(ctx: JobContext):
      initial_ctx = llm.ChatContext().append(
          role="system",
          text="You are a helpful Tamil language assistant."
      )
      assistant = VoiceAssistant(
          vad=silero.VAD.load(),
          stt=groq.STT(model="whisper-large-v3"),
          llm=groq.LLM(model="llama-3.1-70b-versatile"),
          tts=groq.TTS(),  # or cartesia.TTS() for Tamil
          chat_ctx=initial_ctx,
      )
      await ctx.connect(auto_subscribe=AutoSubscribe.AUDIO_ONLY)
      assistant.start(ctx.room)

  if __name__ == "__main__":
      cli.run_app(WorkerOptions(entrypoint_fnc=entrypoint))


OPTION C: Vocode (open-source, self-hostable)
==============================================
GitHub: https://github.com/vocodedev/vocode-python

Install:
  pip install vocode

Example:

  from vocode.streaming.agent.chat_gpt_agent import ChatGPTAgent
  from vocode.streaming.models.agent import ChatGPTAgentConfig
  from vocode.streaming.synthesizer.eleven_labs_synthesizer import ElevenLabsSynthesizer
  from vocode.streaming.transcriber.deepgram_transcriber import DeepgramTranscriber

  # Create streaming conversation
  conversation = StreamingConversation(
      transcriber=DeepgramTranscriber(...),
      agent=ChatGPTAgent(ChatGPTAgentConfig(initial_message=...)),
      synthesizer=ElevenLabsSynthesizer(...),
  )
  await conversation.start()


CURRENT BUILT-IN PIPELINE (no extra install needed)
====================================================
  Browser MediaRecorder (webm/opus)
    ↓ POST /api/transcribe (multipart audio)
  Groq Whisper Large-v3 (REST)
    ↓ transcript text
  POST /api/chat
  Groq LLaMA 3.1 70B
    ↓ response text
  Web Speech API (browser SpeechSynthesis)
    ↓ spoken audio

Latency: ~1.5-3s end-to-end (limited by REST round-trips)
For <300ms: use Pipecat or LiveKit Agents above.
"""
