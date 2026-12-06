import 'package:flutter/material.dart';
import '../models/lip_sync_session.dart';
import '../widgets/mouth_custom_painter.dart';

class LearnMouthChartScreen extends StatefulWidget {
  const LearnMouthChartScreen({super.key});

  @override
  State<LearnMouthChartScreen> createState() => _LearnMouthChartScreenState();
}

class _LearnMouthChartScreenState extends State<LearnMouthChartScreen> {
  VisemeShape _selected = VisemeShape.o;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Interactive Mouth Chart & Learn')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Row(
                  children: [
                    SizedBox(
                      width: 96,
                      height: 96,
                      child: CustomPaint(
                        painter: MouthCustomPainter(shape: _selected),
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Preston Blair: ${_selected.label} (Rhubarb ${_selected.rhubarbCode})',
                            style: const TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text('Typical sounds: ${_selected.typicalSounds}'),
                          const SizedBox(height: 4),
                          const Text(
                            'Tip: Hold vowels for at least 2 frames to prevent mouth flapping, and never skip M/B/P closures.',
                            style: TextStyle(fontSize: 12),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 12),
            Expanded(
              child: GridView.count(
                crossAxisCount: 3,
                mainAxisSpacing: 8,
                crossAxisSpacing: 8,
                children: VisemeShape.values.map((shape) {
                  final isSelected = shape == _selected;
                  return InkWell(
                    onTap: () => setState(() => _selected = shape),
                    child: Card(
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                        side: BorderSide(
                          color: isSelected ? shape.color : Colors.transparent,
                          width: 2,
                        ),
                      ),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          SizedBox(
                            width: 54,
                            height: 54,
                            child: CustomPaint(
                              painter: MouthCustomPainter(shape: shape),
                            ),
                          ),
                          const SizedBox(height: 6),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 8,
                              vertical: 2,
                            ),
                            decoration: BoxDecoration(
                              color: shape.color,
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              '${shape.label} (${shape.rhubarbCode})',
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 11,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  );
                }).toList(),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
