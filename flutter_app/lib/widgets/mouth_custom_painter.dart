import 'package:flutter/material.dart';
import '../models/lip_sync_session.dart';

class MouthCustomPainter extends CustomPainter {
  final VisemeShape shape;

  const MouthCustomPainter({required this.shape});

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 200.0;
    final center = Offset(size.width / 2, size.height / 2);
    final radius = size.width * 0.42;

    final skinPaint = Paint()..color = const Color(0xFFF7D7B5);
    final cheekPaint = Paint()..color = const Color(0x40F472B6);
    final outlinePaint = Paint()
      ..color = const Color(0xFF33241B)
      ..style = PaintingStyle.stroke
      ..strokeWidth = (3.8 * s).clamp(1.6, 5.0)
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    canvas.drawCircle(center, radius, skinPaint);
    canvas.drawCircle(center, radius, outlinePaint);

    canvas.drawOval(
      Rect.fromCenter(
        center: center.translate(-radius * 0.52, radius * 0.14),
        width: 22 * s,
        height: 12 * s,
      ),
      cheekPaint,
    );
    canvas.drawOval(
      Rect.fromCenter(
        center: center.translate(radius * 0.52, radius * 0.14),
        width: 22 * s,
        height: 12 * s,
      ),
      cheekPaint,
    );

    final eyePaint = Paint()..color = const Color(0xFF29201B);
    final highlightPaint = Paint()..color = Colors.white;
    final leftEye = center.translate(-radius * 0.35, -radius * 0.20);
    final rightEye = center.translate(radius * 0.35, -radius * 0.20);

    canvas.drawCircle(leftEye, 7.0 * s, eyePaint);
    canvas.drawCircle(rightEye, 7.0 * s, eyePaint);
    canvas.drawCircle(leftEye.translate(-2.0 * s, -2.0 * s), 2.2 * s, highlightPaint);
    canvas.drawCircle(rightEye.translate(-2.0 * s, -2.0 * s), 2.2 * s, highlightPaint);

    final browPaint = Paint()
      ..color = const Color(0xFF33241B)
      ..style = PaintingStyle.stroke
      ..strokeWidth = (3.0 * s).clamp(1.2, 4.0)
      ..strokeCap = StrokeCap.round;
    canvas.drawLine(
      leftEye.translate(-10 * s, -15 * s),
      leftEye.translate(10 * s, -17 * s),
      browPaint,
    );
    canvas.drawLine(
      rightEye.translate(-10 * s, -17 * s),
      rightEye.translate(10 * s, -15 * s),
      browPaint,
    );

    final nosePath = Path()
      ..moveTo(center.dx, center.dy - 4 * s)
      ..quadraticBezierTo(
        center.dx + 6 * s,
        center.dy + 6 * s,
        center.dx - 2 * s,
        center.dy + 9 * s,
      );
    canvas.drawPath(
      nosePath,
      Paint()
        ..color = const Color(0xFF9C7258)
        ..style = PaintingStyle.stroke
        ..strokeWidth = (2.4 * s).clamp(1.0, 3.5)
        ..strokeCap = StrokeCap.round,
    );

    final mouthCenter = center.translate(0, radius * 0.35);
    final cavityPaint = Paint()..color = const Color(0xFF54161B);
    final teethPaint = Paint()..color = Colors.white;
    final tonguePaint = Paint()..color = const Color(0xFFE35D6A);
    final lowerLipPaint = Paint()..color = const Color(0xFFD98A7C);

    switch (shape) {
      case VisemeShape.ai:
        final rect = Rect.fromCenter(
          center: mouthCenter,
          width: 68 * s,
          height: 46 * s,
        );
        canvas.save();
        canvas.clipPath(Path()..addOval(rect));
        canvas.drawOval(rect, cavityPaint);
        canvas.drawRRect(
          RRect.fromRectAndRadius(
            Rect.fromCenter(
              center: mouthCenter.translate(0, -17 * s),
              width: 48 * s,
              height: 12 * s,
            ),
            Radius.circular(4 * s),
          ),
          teethPaint,
        );
        canvas.drawOval(
          Rect.fromCenter(
            center: mouthCenter.translate(0, 17 * s),
            width: 38 * s,
            height: 20 * s,
          ),
          tonguePaint,
        );
        canvas.restore();
        canvas.drawOval(rect, outlinePaint);
        break;

      case VisemeShape.e:
        final rrect = RRect.fromRectAndRadius(
          Rect.fromCenter(
            center: mouthCenter,
            width: 68 * s,
            height: 26 * s,
          ),
          Radius.circular(13 * s),
        );
        canvas.save();
        canvas.clipRRect(rrect);
        canvas.drawRRect(rrect, cavityPaint);
        canvas.drawRect(
          Rect.fromCenter(
            center: mouthCenter.translate(0, -8 * s),
            width: 64 * s,
            height: 10 * s,
          ),
          teethPaint,
        );
        canvas.drawRect(
          Rect.fromCenter(
            center: mouthCenter.translate(0, 9 * s),
            width: 58 * s,
            height: 8 * s,
          ),
          teethPaint,
        );
        canvas.restore();
        canvas.drawRRect(rrect, outlinePaint);
        break;

      case VisemeShape.o:
        final rect = Rect.fromCenter(
          center: mouthCenter,
          width: 38 * s,
          height: 48 * s,
        );
        canvas.drawOval(rect, cavityPaint);
        canvas.drawOval(rect, outlinePaint);
        break;

      case VisemeShape.u:
        final rect = Rect.fromCenter(
          center: mouthCenter,
          width: 22 * s,
          height: 24 * s,
        );
        canvas.drawOval(rect, cavityPaint);
        canvas.drawOval(rect, outlinePaint);
        break;

      case VisemeShape.mbp:
        final mbpPaint = Paint()
          ..color = const Color(0xFF33241B)
          ..style = PaintingStyle.stroke
          ..strokeWidth = (4.8 * s).clamp(2.0, 6.0)
          ..strokeCap = StrokeCap.round;
        canvas.drawLine(
          mouthCenter.translate(-30 * s, 0),
          mouthCenter.translate(30 * s, 0),
          mbpPaint,
        );
        canvas.drawLine(
          mouthCenter.translate(-30 * s, -4 * s),
          mouthCenter.translate(-30 * s, 4 * s),
          browPaint,
        );
        canvas.drawLine(
          mouthCenter.translate(30 * s, -4 * s),
          mouthCenter.translate(30 * s, 4 * s),
          browPaint,
        );
        break;

      case VisemeShape.fv:
        final rrect = RRect.fromRectAndRadius(
          Rect.fromCenter(
            center: mouthCenter,
            width: 58 * s,
            height: 22 * s,
          ),
          Radius.circular(10 * s),
        );
        canvas.save();
        canvas.clipRRect(rrect);
        canvas.drawRRect(rrect, cavityPaint);
        canvas.drawRect(
          Rect.fromCenter(
            center: mouthCenter.translate(0, -4 * s),
            width: 48 * s,
            height: 12 * s,
          ),
          teethPaint,
        );
        canvas.drawOval(
          Rect.fromCenter(
            center: mouthCenter.translate(0, 9 * s),
            width: 54 * s,
            height: 14 * s,
          ),
          lowerLipPaint,
        );
        canvas.restore();
        canvas.drawRRect(rrect, outlinePaint);
        break;

      case VisemeShape.l:
        final rrect = RRect.fromRectAndRadius(
          Rect.fromCenter(
            center: mouthCenter,
            width: 60 * s,
            height: 30 * s,
          ),
          Radius.circular(14 * s),
        );
        canvas.save();
        canvas.clipRRect(rrect);
        canvas.drawRRect(rrect, cavityPaint);
        canvas.drawRect(
          Rect.fromCenter(
            center: mouthCenter.translate(0, -10 * s),
            width: 48 * s,
            height: 9 * s,
          ),
          teethPaint,
        );
        final tonguePath = Path()
          ..moveTo(mouthCenter.dx - 16 * s, mouthCenter.dy + 16 * s)
          ..quadraticBezierTo(
            mouthCenter.dx,
            mouthCenter.dy - 10 * s,
            mouthCenter.dx + 16 * s,
            mouthCenter.dy + 16 * s,
          )
          ..close();
        canvas.drawPath(tonguePath, tonguePaint);
        canvas.restore();
        canvas.drawRRect(rrect, outlinePaint);
        break;

      case VisemeShape.wq:
        final rect = Rect.fromCenter(
          center: mouthCenter,
          width: 28 * s,
          height: 22 * s,
        );
        canvas.drawOval(rect, cavityPaint);
        canvas.drawOval(rect, outlinePaint);
        canvas.drawArc(
          Rect.fromCenter(
            center: mouthCenter,
            width: 38 * s,
            height: 28 * s,
          ),
          2.6,
          1.1,
          false,
          browPaint,
        );
        canvas.drawArc(
          Rect.fromCenter(
            center: mouthCenter,
            width: 38 * s,
            height: 28 * s,
          ),
          -0.55,
          1.1,
          false,
          browPaint,
        );
        break;

      case VisemeShape.rest:
        final restPath = Path()
          ..moveTo(mouthCenter.dx - 26 * s, mouthCenter.dy - 1 * s)
          ..quadraticBezierTo(
            mouthCenter.dx,
            mouthCenter.dy + 5 * s,
            mouthCenter.dx + 26 * s,
            mouthCenter.dy - 1 * s,
          );
        canvas.drawPath(restPath, outlinePaint);
        break;
    }
  }

  @override
  bool shouldRepaint(covariant MouthCustomPainter oldDelegate) {
    return oldDelegate.shape != shape;
  }
}
